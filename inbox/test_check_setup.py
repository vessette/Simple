"""Tests for check_setup.py. No network calls and no real key.

Run them with:  python -m unittest test_check_setup
"""

import io
import os
import unittest
from contextlib import redirect_stdout
from types import SimpleNamespace
from unittest import mock

import anthropic

import check_setup

GOOD_ENV = {"ANTHROPIC_API_KEY": "test-key", "ANTHROPIC_MODEL": "claude-opus-5"}


def run_main(env, client=None):
    """Run main() with a fixed environment; return (exit code, printed text)."""
    output = io.StringIO()
    with mock.patch.dict(os.environ, env, clear=True), \
            mock.patch.object(check_setup, "load_dotenv"), \
            mock.patch.object(check_setup.anthropic, "Anthropic", return_value=client), \
            redirect_stdout(output):
        code = check_setup.main()
    return code, output.getvalue()


class CheckSetupTests(unittest.TestCase):
    def test_success_prints_model_reply_and_token_counts(self):
        client = mock.Mock()
        client.messages.create.return_value = SimpleNamespace(
            model="claude-opus-5",
            content=[
                SimpleNamespace(type="thinking"),
                SimpleNamespace(type="text", text="The connection works."),
            ],
            usage=SimpleNamespace(input_tokens=12, output_tokens=7),
            stop_reason="end_turn",
        )
        code, text = run_main(GOOD_ENV, client)
        self.assertEqual(code, 0)
        for expected in ("claude-opus-5", "The connection works.", "12", "7"):
            self.assertIn(expected, text)

    def test_missing_empty_and_placeholder_keys_are_explained(self):
        for key, expected in ((None, "missing"), ("   ", "missing"),
                              (check_setup.PLACEHOLDER, "placeholder")):
            env = {"ANTHROPIC_MODEL": "claude-opus-5"}
            if key is not None:
                env["ANTHROPIC_API_KEY"] = key
            code, text = run_main(env)
            self.assertEqual(code, 1)
            self.assertIn(expected, text)

    def test_missing_model_is_explained(self):
        code, text = run_main({"ANTHROPIC_API_KEY": "test-key"})
        self.assertEqual(code, 1)
        self.assertIn("model name is missing", text)

    def test_authentication_failure_is_explained(self):
        client = mock.Mock()
        client.messages.create.side_effect = anthropic.AuthenticationError(
            "invalid x-api-key", response=mock.Mock(status_code=401), body=None
        )
        code, text = run_main(GOOD_ENV, client)
        self.assertEqual(code, 1)
        self.assertIn("rejected your API key", text)
        self.assertNotIn("test-key", text)


if __name__ == "__main__":
    unittest.main()
