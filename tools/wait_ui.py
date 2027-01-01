"""Check browser state from Playwright without requiring in-page eval."""
from time import monotonic


def wait_ui(page, expression, timeout=8):
    deadline = monotonic() + timeout
    while monotonic() < deadline:
        if page.evaluate(expression):
            return
        page.wait_for_timeout(50)
    raise TimeoutError(expression)
