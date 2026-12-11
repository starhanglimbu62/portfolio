"""Development settings."""

import os
from pathlib import Path

from config.env import env_list, load_env_file

REPO_ROOT = Path(__file__).resolve().parents[3]
load_env_file(REPO_ROOT / ".env")

os.environ.setdefault(
    "DJANGO_SECRET_KEY", "django-insecure-dev-only-do-not-use-in-production"
)
os.environ.setdefault(
    "DATABASE_URL", "postgresql://portfolio:portfolio@127.0.0.1:5432/portfolio"
)

from .base import *  # noqa: E402,F401,F403

DEBUG = True

ALLOWED_HOSTS = env_list(
    "DJANGO_ALLOWED_HOSTS", ["localhost", "127.0.0.1", "[::1]"]
)
CSRF_TRUSTED_ORIGINS = env_list(
    "DJANGO_CSRF_TRUSTED_ORIGINS",
    ["http://localhost:5173", "http://127.0.0.1:5173"],
)
