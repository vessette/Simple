"""Tests for triage_one.py. No network calls and no real key.

Run them with:  python -m unittest test_triage_one
"""

import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

import pydantic

import triage_one

GOOD = {
    "urgency": "low",
    "category": "internal",
    "one_line_summary": "Meeting time change requested.",
    "suggested_next_action": "Reply to confirm the new time.",
    "owner": "Operations",
    "confidence": 0.9,
}


def client_returning(parsed, stop_reason="end_turn"):
    client = mock.Mock()
    client.messages.parse.return_value = SimpleNamespace(
        parsed_output=parsed, stop_reason=stop_reason
    )
    return client


class TriageOneTests(unittest.TestCase):
    def test_result_is_printed_as_a_readable_block(self):
        parsed = triage_one.Triage(**GOOD)
        result = triage_one.triage(client_returning(parsed), "claude-opus-5", "hello")
        text = triage_one.format_result("msg01.txt", result)
        for expected in ("LOW", "internal", "Operations", "90%"):
            self.assertIn(expected, text)
        self.assertNotIn("{", text)

    def test_values_outside_the_allowed_set_are_rejected(self):
        for field, bad in (("urgency", "critical"), ("category", "hr"),
                           ("confidence", 1.5), ("confidence", -0.1),
                           ("extra_field", "x")):
            with self.assertRaises(pydantic.ValidationError):
                triage_one.Triage(**{**GOOD, field: bad})

    def test_refusal_or_cut_off_answer_is_explained(self):
        for stop_reason in ("refusal", "max_tokens"):
            with self.assertRaises(triage_one.TriageError):
                triage_one.triage(client_returning(None, stop_reason), "m", "hello")

    def test_missing_and_empty_files_are_explained(self):
        with tempfile.TemporaryDirectory() as folder:
            empty = Path(folder) / "empty.txt"
            empty.write_text("   ", encoding="utf-8")
            for path in (Path(folder) / "nope.txt", empty):
                with self.assertRaises(triage_one.TriageError):
                    triage_one.read_message(path)


if __name__ == "__main__":
    unittest.main()
