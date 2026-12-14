"""Sort every message in the inbox folder, then gate and report the results.

Run it with:  python triage_all.py

Each run replaces triage_results.csv and run_report.md. A message that fails is
recorded in its row and the run carries on. High urgency, low confidence and failed
messages are queued for human review; the rest are auto-cleared.
"""

import csv
import os
import sys
import time
from pathlib import Path

import anthropic
from dotenv import load_dotenv

from check_setup import ENV_FILE, describe_api_error, find_setting_problem
from report import REVIEW, apply_gate, build_report, headers_of
from triage_one import TIMEOUT_SECONDS, TriageError, read_message, triage_with_usage

HERE = Path(__file__).resolve().parent
INBOX = HERE / "inbox"
RESULTS = HERE / "triage_results.csv"
REPORT = HERE / "run_report.md"
ATTEMPTS = 2  # the first try plus one retry
RETRY_WAIT_SECONDS = 2.0
COLUMNS = [
    "file", "status", "review", "review_reason", "urgency", "category", "owner", "confidence",
    "one_line_summary", "suggested_next_action", "attempts", "error",
]


def explain(error, model):
    """One line of plain English for the error column."""
    if isinstance(error, TriageError):
        text = str(error)
    elif isinstance(error, anthropic.APIError):
        text = describe_api_error(error, model)
    else:
        text = f"Unexpected problem ({type(error).__name__}): {error}"
    return " ".join(text.split())


def count(totals, usage):
    if usage is not None:
        totals["input"] += usage.input_tokens
        totals["output"] += usage.output_tokens


def process(client, model, path, totals):
    """Return one CSV row. Never raises for a problem with this message."""
    row = dict.fromkeys(COLUMNS, "")
    row.update(file=path.name, status="failed", attempts=0)
    try:
        message = read_message(path)
    except Exception as error:  # a bad file must not stop the run; it is recorded
        row["error"] = explain(error, model)
        return row

    for attempt in range(1, ATTEMPTS + 1):
        row["attempts"] = attempt
        try:
            result, usage = triage_with_usage(client, model, message)
        except Exception as error:  # same: record it, retry once, then move on
            count(totals, getattr(error, "usage", None))
            row["error"] = explain(error, model)
            if attempt < ATTEMPTS:
                print(f"    {path.name} failed, retrying once...")
                time.sleep(RETRY_WAIT_SECONDS)
            continue
        count(totals, usage)
        row.update(result.model_dump(), status="ok", error="")
        break
    return row


def safe_cell(value):
    """Stop a spreadsheet from running text that happens to look like a formula."""
    if isinstance(value, str) and value.startswith(("=", "+", "-", "@", "\t", "\r")):
        return "'" + value
    return value


def write_results(rows, path):
    temporary = path.with_name(path.name + ".tmp")
    # utf-8-sig lets Excel display accents and dashes correctly.
    with temporary.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=COLUMNS)
        writer.writeheader()
        for row in rows:
            writer.writerow({key: safe_cell(value) for key, value in row.items()})
    temporary.replace(path)  # the old file stays whole until the new one is ready


def results_file_is_locked(path):
    try:
        if path.exists():
            with path.open("a"):
                pass
    except PermissionError:
        return True
    return False


def run(client, model, inbox, results, report):
    """Process the folder, write both files, print the totals. Return the rows."""
    files = sorted(inbox.glob("*.txt"))
    totals = {"input": 0, "output": 0}
    rows = []
    started = time.monotonic()
    for number, path in enumerate(files, start=1):
        print(f"[{number}/{len(files)}] {path.name}...", flush=True)
        row = process(client, model, path, totals)
        apply_gate(row)
        rows.append(row)
        if row["status"] == "ok":
            print(f"    done: {row['urgency']} / {row['category']} - {row['review']}")
        else:
            print(f"    FAILED: {row['error']}")
        write_results(rows, results)  # saved as we go, so stopping early loses little

    seconds = time.monotonic() - started
    headers = {path.name: headers_of(path) for path in files}
    report.write_text(build_report(rows, headers, seconds, totals), encoding="utf-8")

    flagged = sum(row["review"] == REVIEW for row in rows)
    succeeded = sum(row["status"] == "ok" for row in rows)
    print(f"\nSucceeded: {succeeded}   Failed: {len(rows) - succeeded}")
    print(f"Needs human review: {flagged}   Auto-cleared: {len(rows) - flagged}")
    print(f"Elapsed time: {seconds:.1f} seconds")
    print(f"Input tokens: {totals['input']:,}   Output tokens: {totals['output']:,}")
    print(f"Results saved to: {results}")
    print(f"Report saved to: {report}")
    return rows


def main():
    load_dotenv(ENV_FILE)
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    model = os.environ.get("ANTHROPIC_MODEL")
    problem = find_setting_problem(api_key, model)
    if problem:
        print(problem)
        return 1
    if not sorted(INBOX.glob("*.txt")):
        print(f"There are no .txt files in {INBOX}")
        return 1
    if results_file_is_locked(RESULTS):
        print(f"Close {RESULTS.name} (it may be open in Excel), then run this again.")
        return 1

    # max_retries=0: this script does the single retry itself, so it is exactly one.
    client = anthropic.Anthropic(
        api_key=api_key.strip(), timeout=TIMEOUT_SECONDS, max_retries=0
    )
    try:
        rows = run(client, model.strip(), INBOX, RESULTS, REPORT)
    except OSError as error:
        print(f"Could not save {error.filename}: {error.strerror}")
        return 1
    return 0 if all(row["status"] == "ok" for row in rows) else 2


if __name__ == "__main__":
    sys.stdout.reconfigure(errors="replace")
    sys.exit(main())
