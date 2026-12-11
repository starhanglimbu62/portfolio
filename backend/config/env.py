"""Environment helpers.

The project deliberately avoids django-environ and python-dotenv. Settings are
read from real environment variables, and development may load a local .env
file through the small loader below.
"""

from __future__ import annotations

import os
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit

from django.core.exceptions import ImproperlyConfigured

_DATABASE_OPTION_KEYS = ("sslmode", "connect_timeout", "application_name")
_BOOLEAN_TRUE = {"1", "true", "yes", "on"}
_BOOLEAN_FALSE = {"0", "false", "no", "off"}


def load_env_file(path: Path) -> None:
    """Load KEY=value lines from path, never overriding existing variables."""
    if not path.is_file():
        return

    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[len("export ") :].lstrip()

        key, separator, value = line.partition("=")
        if not separator:
            continue

        key = key.strip()
        if not key:
            continue

        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in {"'", '"'}:
            value = value[1:-1]

        os.environ.setdefault(key, value)


def env_list(name: str, default: list[str] | None = None) -> list[str]:
    """Read a comma-separated environment variable as a list."""
    raw = os.environ.get(name, "")
    values = [part.strip() for part in raw.split(",") if part.strip()]
    if values:
        return values
    return list(default or [])


def env_bool(name: str, default: bool = False) -> bool:
    """Read a strict boolean environment variable."""
    raw = os.environ.get(name)
    if raw is None or raw.strip() == "":
        return default

    normalized = raw.strip().lower()
    if normalized in _BOOLEAN_TRUE:
        return True
    if normalized in _BOOLEAN_FALSE:
        return False
    raise ImproperlyConfigured(f"{name} must be a boolean value.")


def require_env(name: str) -> str:
    """Return a non-empty environment variable or fail with a clear error."""
    value = os.environ.get(name, "").strip()
    if not value:
        raise ImproperlyConfigured(f"{name} is required.")
    return value


def parse_database_url(url: str) -> dict:
    """Convert a PostgreSQL URL into a Django DATABASES entry.

    Supports both TCP and Unix-socket connections, for example:
      postgresql://user:pass@127.0.0.1:5432/portfolio?sslmode=require
      postgresql://postgres@/portfolio?host=/var/run/postgresql
    """
    parsed = urlsplit(url)
    if parsed.scheme not in {"postgres", "postgresql"}:
        raise ImproperlyConfigured(
            "DATABASE_URL must use the postgres:// or postgresql:// scheme."
        )

    try:
        port = parsed.port
    except ValueError as exc:
        raise ImproperlyConfigured("DATABASE_URL contains an invalid port.") from exc

    query = parse_qs(parsed.query)
    host = query.get("host", [parsed.hostname or ""])[0]
    database = parsed.path.lstrip("/") or "postgres"

    if not database or "/" in database:
        raise ImproperlyConfigured(
            "DATABASE_URL must include a single database name in its path."
        )

    config = {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": database,
        "USER": unquote(parsed.username or ""),
        "PASSWORD": unquote(parsed.password or ""),
        "HOST": host,
        "PORT": str(port) if port else "",
        "CONN_MAX_AGE": 60,
        "CONN_HEALTH_CHECKS": True,
    }

    options = {
        key: query[key][0]
        for key in _DATABASE_OPTION_KEYS
        if key in query and query[key][0]
    }
    if options:
        config["OPTIONS"] = options

    return config
