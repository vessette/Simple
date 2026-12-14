"""The quality gate, and the manager's summary of a triage run."""

from collections import Counter
from datetime import datetime, timedelta, timezone

CONFIDENCE_THRESHOLD = 0.75
REVIEW = "needs review"
CLEARED = "auto-cleared"
URGENCIES = ["high", "medium", "low"]
CATEGORIES = ["outage", "billing", "sales", "internal", "vendor", "spam", "unclear"]


def review_reasons(row):
    """Why a person must look at this message. An empty list means auto-cleared."""
    if row["status"] != "ok":
        return ["it could not be processed"]
    reasons = []
    if row["urgency"] == "high":
        reasons.append("marked high urgency")
    if row["confidence"] < CONFIDENCE_THRESHOLD:
        reasons.append(
            f"low confidence ({row['confidence']:.0%}, "
            f"below the {CONFIDENCE_THRESHOLD:.0%} bar)"
        )
    return reasons


def apply_gate(row):
    reasons = review_reasons(row)
    row["review"] = REVIEW if reasons else CLEARED
    row["review_reason"] = "; ".join(reasons)


def headers_of(path):
    """Sender and subject, so the report can name a message without its filename."""
    found = {"from": "unknown sender", "subject": "no subject"}
    try:
        text = path.read_text(encoding="utf-8-sig")
    except (OSError, UnicodeDecodeError):
        return found  # the failure itself is already recorded in the message's row
    for line in text.splitlines():
        if not line.strip():
            break
        name, separator, value = line.partition(":")
        if separator and name.lower() in found and value.strip():
            found[name.lower()] = value.strip()
    return found


def clean(value):
    """Message text is untrusted: keep it on one line and stop it adding formatting."""
    text = " ".join(str(value).split())
    for character in "\\`*_[]<>|#":
        text = text.replace(character, "\\" + character)
    return text


def central_time(now=None):
    """US Central time, worked out here because Windows Python has no zone database."""
    now = now or datetime.now(timezone.utc)

    def sunday(month, nth, utc_hour):
        first = datetime(now.year, month, 1, utc_hour, tzinfo=timezone.utc)
        return first + timedelta(days=(6 - first.weekday()) % 7 + 7 * (nth - 1))

    summer = sunday(3, 2, 8) <= now < sunday(11, 1, 7)
    local = now - timedelta(hours=5 if summer else 6)
    hour = local.hour % 12 or 12
    return (f"{local:%B} {local.day}, {local.year} at {hour}:{local:%M %p} "
            f"{'CDT' if summer else 'CST'}")


def breakdown(title, names, counts):
    lines = [f"| {title} | Messages |", "|---|---|"]
    lines += [f"| {name} | {counts[name]} |" for name in names]
    return lines


def review_entry(row, headers):
    lines = [
        f"### {clean(headers['subject'])}",
        f"From {clean(headers['from'])} (file {clean(row['file'])})",
        "",
        f"- **Why a person is needed:** {row['review_reason']}",
    ]
    if row["status"] == "ok":
        lines += [
            f"- **What it is about:** {clean(row['one_line_summary'])}",
            f"- **Suggested next step:** {clean(row['suggested_next_action'])}",
            f"- **Suggested team:** {clean(row['owner'])}",
        ]
    return lines + [""]


def build_report(rows, headers, seconds, totals, generated=None):
    done = [row for row in rows if row["status"] == "ok"]
    failed = [row for row in rows if row["status"] != "ok"]
    flagged = [row for row in rows if row["review"] == REVIEW]
    cleared = [row for row in rows if row["review"] == CLEARED]
    # Failures first, then high urgency, then the least certain.
    flagged.sort(key=lambda r: (r["status"] == "ok", r["urgency"] != "high",
                                r["confidence"] or 0))

    lines = [
        "# Shared inbox triage report",
        "",
        f"Run finished {central_time(generated)}.",
        "",
        f"**{len(flagged)} of {len(rows)} messages need a person. "
        f"{len(cleared)} were auto-cleared.**",
        "",
        "A message is sent to a person if it is marked high urgency, if the AI's "
        f"confidence is below {CONFIDENCE_THRESHOLD:.0%}, or if it could not be "
        "processed. Auto-cleared means no one was asked to check the AI's sorting. "
        "It does not mean the message has been answered or acted on.",
        "",
        "## At a glance",
        "",
        "| Measure | Result |",
        "|---|---|",
        f"| Total messages | {len(rows)} |",
        f"| Needs human review | {len(flagged)} |",
        f"| Auto-cleared | {len(cleared)} |",
        f"| Failures | {len(failed)} |",
        "",
        "## Messages that need a person",
        "",
    ]
    if not flagged:
        lines += ["None in this run.", ""]
    for row in flagged:
        lines += review_entry(row, headers[row["file"]])

    lines += ["## Auto-cleared", ""]
    lines += [
        f"- {clean(headers[r['file']]['subject'])} ({r['urgency']} urgency, "
        f"{r['category']})"
        for r in cleared
    ] or ["None in this run."]

    lines += ["", "## By urgency", ""]
    lines += breakdown("Urgency", URGENCIES, Counter(r["urgency"] for r in done))
    lines += ["", "## By category", ""]
    lines += breakdown("Category", CATEGORIES, Counter(r["category"] for r in done))
    if failed:
        lines += ["", "Failed messages are not counted in these two tables."]

    lines += ["", "## Failures", ""]
    lines += [f"- {clean(r['file'])}: {clean(r['error'])}" for r in failed] or ["None."]

    lines += [
        "",
        "## Run cost and time",
        "",
        f"- Time taken: {seconds:.1f} seconds",
        f"- Tokens used (the unit the AI service bills by): {totals['input']:,} in, "
        f"{totals['output']:,} out",
        "",
        "## How far to trust this",
        "",
        "The confidence figure is the AI's own estimate, not a measured accuracy "
        "rate. A confidently wrong answer would be auto-cleared, so someone should "
        "spot-check cleared messages.",
        "",
    ]
    return "\n".join(lines)
