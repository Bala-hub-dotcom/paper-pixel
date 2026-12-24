"""Entry point for launching the Paper Pixel Flask web app."""

from __future__ import annotations

import os
from pathlib import Path


def _load_env_file() -> None:
    """Load key=value pairs from a local .env file without overriding os.environ."""
    candidates = [Path.cwd() / ".env", Path(__file__).resolve().parents[2] / ".env"]
    seen: set[Path] = set()
    for path in candidates:
        resolved = path.resolve()
        if resolved in seen or not resolved.is_file():
            continue
        seen.add(resolved)
        for raw_line in resolved.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip()
            if len(value) >= 2 and value[0] == value[-1] and value[0] in {"'", '"'}:
                value = value[1:-1]
            if key:
                os.environ.setdefault(key, value)


_load_env_file()

from .ui import create_app

app = create_app()


def main() -> None:
    """Start Flask's built-in web server."""
    app.run(
        host=os.environ.get("UTILITY_HOST", "127.0.0.1"),
        port=int(os.environ.get("UTILITY_PORT", "5000")),
        debug=False,
    )
