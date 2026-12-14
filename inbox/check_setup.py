"""Check that this computer can talk to Claude.

Run it with:  python check_setup.py

Settings come from the .env file next to this script. A setting already saved in
Windows takes priority over the same line in .env.
"""

import os
import sys
from pathlib import Path

import anthropic
from dotenv import load_dotenv

ENV_FILE = Path(__file__).resolve().with_name(".env")
PLACEHOLDER = "paste-your-key-here"
PROMPT = "Reply with a single sentence confirming that the connection works."
TIMEOUT_SECONDS = 30.0
MAX_RETRIES = 2  # the SDK retries timeouts, rate limits and server errors itself
MAX_TOKENS = 16000  # a ceiling, not a target; it includes any thinking the model does

WHERE_TO_FIX = (
    "The key can come from either of these places, and Windows wins if both are set:\n"
    "  1. The Windows environment variable ANTHROPIC_API_KEY. After changing it,\n"
    "     close and reopen your terminal (and VS Code).\n"
    f"  2. The ANTHROPIC_API_KEY= line in {ENV_FILE}"
)


def find_setting_problem(api_key, model):
    """Return a plain-English description of what to fix, or None if all is well."""
    key = (api_key or "").strip()
    if not key:
        return f"Your API key is missing or empty.\n{WHERE_TO_FIX}"
    if key == PLACEHOLDER:
        return (
            f'Your API key is still the placeholder text "{PLACEHOLDER}".\n'
            f"Replace it with your real key.\n{WHERE_TO_FIX}"
        )
    if not (model or "").strip():
        return (
            "The model name is missing or empty.\n"
            f"Add this line to {ENV_FILE}:\n  ANTHROPIC_MODEL=claude-opus-5"
        )
    return None


def ask_claude(client, model):
    return client.messages.create(
        model=model,
        max_tokens=MAX_TOKENS,
        messages=[{"role": "user", "content": PROMPT}],
    )


def format_result(response):
    reply = " ".join(b.text for b in response.content if b.type == "text").strip()
    if not reply:
        reply = f"(no text came back; the stop reason was {response.stop_reason})"
    return (
        f"Model that answered: {response.model}\n"
        f"Reply: {reply}\n"
        f"Input tokens: {response.usage.input_tokens}\n"
        f"Output tokens: {response.usage.output_tokens}"
    )


def describe_api_error(error, model):
    """Turn an SDK error into advice. Most specific kinds are checked first."""
    if isinstance(error, anthropic.AuthenticationError):
        return (
            "Anthropic rejected your API key (authentication failed).\n"
            "Check that the whole key was copied and has not been deleted or disabled.\n"
            f"{WHERE_TO_FIX}"
        )
    if isinstance(error, anthropic.PermissionDeniedError):
        return f"Your key is valid but is not allowed to use the model {model}."
    if isinstance(error, anthropic.NotFoundError):
        return (
            f"Anthropic does not recognise the model name {model}.\n"
            f"Check the ANTHROPIC_MODEL= line in {ENV_FILE}"
        )
    if isinstance(error, anthropic.RateLimitError):
        return "Too many requests, or a usage limit was reached. Wait a minute and try again."
    if isinstance(error, anthropic.APITimeoutError):
        return "Claude took too long to answer. Try again."
    if isinstance(error, anthropic.APIConnectionError):
        return "Could not reach Anthropic. Check your internet connection, VPN or firewall."
    if isinstance(error, anthropic.APIStatusError):
        return f"Anthropic returned error {error.status_code}: {error.message}"
    return f"The request failed ({type(error).__name__}). Try again."


def main():
    load_dotenv(ENV_FILE)
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    model = os.environ.get("ANTHROPIC_MODEL")

    problem = find_setting_problem(api_key, model)
    if problem:
        print(problem)
        return 1

    client = anthropic.Anthropic(
        api_key=api_key.strip(), timeout=TIMEOUT_SECONDS, max_retries=MAX_RETRIES
    )
    try:
        response = ask_claude(client, model.strip())
    except anthropic.APIError as error:
        print(describe_api_error(error, model))
        return 1

    print(format_result(response))
    return 0


if __name__ == "__main__":
    sys.exit(main())
