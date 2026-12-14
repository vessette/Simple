"""Tests for triage_all.py. No network calls and no real key.

Run them with:  python -m unittest test_triage_all
"""

import csv
import io
import tempfile
import unittest
from contextlib import redirect_stdout
from datetime import datetime, timezone
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

import report
import triage_all
from test_triage_one import GOOD
from triage_one import Triage

USAGE = SimpleNamespace(input_tokens=100, output_tokens=20)
OK = SimpleNamespace(parsed_output=Triage(**GOOD), stop_reason="end_turn", usage=USAGE)


def run_on(files, replies):
    """Run a batch over temporary files; return (rows, CSV rows, printed text, client)."""
    client = mock.Mock()
    client.messages.parse.side_effect = replies
    output = io.StringIO()
    with tempfile.TemporaryDirectory() as folder, redirect_stdout(output), \
            mock.patch.object(triage_all.time, "sleep"):
        inbox = Path(folder)
        for name, content in files.items():
            (inbox / name).write_bytes(content)
        results = inbox / "results.csv"
        summary = inbox / "run_report.md"
        rows = triage_all.run(client, "claude-opus-5", inbox, results, summary)
        text_of_report = summary.read_text(encoding="utf-8")
        for row in rows:
            row["report"] = text_of_report
        with results.open(encoding="utf-8-sig", newline="") as handle:
            saved = list(csv.DictReader(handle))
    return rows, saved, output.getvalue(), client


class TriageAllTests(unittest.TestCase):
    def test_bad_files_are_recorded_and_the_rest_still_run(self):
        files = {"a.txt": b"hello", "b.txt": b"", "c.txt": b"\xff\xfe\x00bad",
                 "d.txt": b"bye"}
        rows, saved, text, client = run_on(files, [OK, OK])
        self.assertEqual([r["status"] for r in saved], ["ok", "failed", "failed", "ok"])
        self.assertEqual(client.messages.parse.call_count, 2)
        self.assertIn("Succeeded: 2   Failed: 2", text)
        self.assertIn("Input tokens: 200   Output tokens: 40", text)

    def test_a_failed_call_is_retried_once_and_can_recover(self):
        rows, saved, text, client = run_on({"a.txt": b"hi"}, [RuntimeError("boom"), OK])
        self.assertEqual((saved[0]["status"], saved[0]["attempts"]), ("ok", "2"))
        self.assertEqual(saved[0]["error"], "")

    def test_gives_up_after_one_retry_and_carries_on(self):
        replies = [RuntimeError("boom"), RuntimeError("boom"), OK]
        rows, saved, text, client = run_on({"a.txt": b"hi", "b.txt": b"yo"}, replies)
        self.assertEqual([r["status"] for r in saved], ["failed", "ok"])
        self.assertEqual(client.messages.parse.call_count, 3)
        self.assertIn("boom", saved[0]["error"])

    def test_gate_boundaries(self):
        def row(urgency="low", confidence=0.9, status="ok"):
            return {"status": status, "urgency": urgency, "confidence": confidence}

        self.assertEqual(report.review_reasons(row(confidence=0.75)), [])
        self.assertTrue(report.review_reasons(row(confidence=0.7499)))
        self.assertTrue(report.review_reasons(row(urgency="high", confidence=1.0)))
        self.assertEqual(report.review_reasons(row(urgency="medium")), [])
        self.assertTrue(report.review_reasons(row(status="failed")))

    def test_report_queues_failures_and_names_messages(self):
        files = {"a.txt": b"Subject: Printer toner\n\nhi", "b.txt": b""}
        rows, saved, text, client = run_on(files, [OK])
        self.assertEqual([r["review"] for r in saved], [report.CLEARED, report.REVIEW])
        written = rows[0]["report"]
        self.assertIn("1 of 2 messages need a person. 1 were auto-cleared.", written)
        self.assertIn("Printer toner", written)
        self.assertIn("it could not be processed", written)

    def test_message_text_cannot_add_formatting(self):
        self.assertEqual(report.clean("a\n# <b>|"), r"a \# \<b\>\|")

    def test_central_time_in_winter_and_summer(self):
        winter = datetime(2026, 12, 7, 18, 5, tzinfo=timezone.utc)
        summer = datetime(2026, 7, 1, 18, 5, tzinfo=timezone.utc)
        self.assertEqual(report.central_time(winter), "December 7, 2026 at 12:05 PM CST")
        self.assertEqual(report.central_time(summer), "July 1, 2026 at 1:05 PM CDT")

    def test_formula_like_text_is_neutralised(self):
        self.assertEqual(triage_all.safe_cell("=HYPERLINK()"), "'=HYPERLINK()")
        self.assertEqual(triage_all.safe_cell("Reply today"), "Reply today")


if __name__ == "__main__":
    unittest.main()
