import os
import tempfile
from pathlib import Path
from unittest import mock

from django.core.exceptions import ImproperlyConfigured
from django.test import SimpleTestCase

from config.env import (
    env_bool,
    env_list,
    load_env_file,
    parse_database_url,
    require_env,
)


class DatabaseUrlTests(SimpleTestCase):
    def test_parses_tcp_url(self):
        config = parse_database_url(
            "postgresql://user:p%40ss@db.example.com:6543/portfolio"
            "?sslmode=require&connect_timeout=5"
        )

        self.assertEqual(config["ENGINE"], "django.db.backends.postgresql")
        self.assertEqual(config["NAME"], "portfolio")
        self.assertEqual(config["USER"], "user")
        self.assertEqual(config["PASSWORD"], "p@ss")
        self.assertEqual(config["HOST"], "db.example.com")
        self.assertEqual(config["PORT"], "6543")
        self.assertEqual(config["OPTIONS"], {"sslmode": "require", "connect_timeout": "5"})
        self.assertTrue(config["CONN_HEALTH_CHECKS"])

    def test_parses_unix_socket_url(self):
        config = parse_database_url(
            "postgresql://postgres@/portfolio?host=%2Ftmp%2Fportfolio-pgdata"
        )

        self.assertEqual(config["NAME"], "portfolio")
        self.assertEqual(config["HOST"], "/tmp/portfolio-pgdata")
        self.assertEqual(config["PORT"], "")
        self.assertNotIn("OPTIONS", config)

    def test_accepts_postgres_scheme(self):
        config = parse_database_url("postgres://localhost/portfolio")

        self.assertEqual(config["NAME"], "portfolio")

    def test_rejects_another_scheme(self):
        with self.assertRaisesMessage(ImproperlyConfigured, "postgres://"):
            parse_database_url("sqlite:///db.sqlite3")

    def test_rejects_an_invalid_port(self):
        with self.assertRaisesMessage(ImproperlyConfigured, "invalid port"):
            parse_database_url("postgresql://user@localhost:notaport/portfolio")

    def test_rejects_nested_database_paths(self):
        with self.assertRaisesMessage(ImproperlyConfigured, "single database name"):
            parse_database_url("postgresql://localhost/portfolio/extra")


class ScalarEnvTests(SimpleTestCase):
    def test_env_list_trims_values_and_falls_back(self):
        with mock.patch.dict(
            os.environ, {"PORTFOLIO_TEST_LIST": " one, two ,,three "}, clear=False
        ):
            self.assertEqual(
                env_list("PORTFOLIO_TEST_LIST"), ["one", "two", "three"]
            )

        with mock.patch.dict(os.environ, {}, clear=False):
            os.environ.pop("PORTFOLIO_TEST_LIST", None)
            self.assertEqual(
                env_list("PORTFOLIO_TEST_LIST", ["fallback"]), ["fallback"]
            )

    def test_env_bool_accepts_known_values(self):
        for raw, expected in [
            ("yes", True),
            ("TRUE", True),
            ("0", False),
            ("off", False),
        ]:
            with self.subTest(raw=raw):
                with mock.patch.dict(
                    os.environ, {"PORTFOLIO_TEST_BOOL": raw}, clear=False
                ):
                    self.assertIs(env_bool("PORTFOLIO_TEST_BOOL"), expected)

    def test_env_bool_rejects_unknown_values(self):
        with mock.patch.dict(
            os.environ, {"PORTFOLIO_TEST_BOOL": "sometimes"}, clear=False
        ):
            with self.assertRaisesMessage(ImproperlyConfigured, "PORTFOLIO_TEST_BOOL"):
                env_bool("PORTFOLIO_TEST_BOOL")

    def test_require_env_rejects_blank_values(self):
        with mock.patch.dict(
            os.environ, {"PORTFOLIO_TEST_REQUIRED": "  "}, clear=False
        ):
            with self.assertRaisesMessage(
                ImproperlyConfigured, "PORTFOLIO_TEST_REQUIRED"
            ):
                require_env("PORTFOLIO_TEST_REQUIRED")


class EnvFileTests(SimpleTestCase):
    def test_loads_values_without_overriding_the_environment(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / ".env"
            path.write_text(
                "# local values\n"
                "PORTFOLIO_NEW_KEY=from-file\n"
                "PORTFOLIO_EXISTING_KEY=from-file\n"
                "export PORTFOLIO_QUOTED='two words'\n"
                "PORTFOLIO_BARE\n",
                encoding="utf-8",
            )

            with mock.patch.dict(
                os.environ, {"PORTFOLIO_EXISTING_KEY": "from-environment"}, clear=False
            ):
                os.environ.pop("PORTFOLIO_NEW_KEY", None)
                os.environ.pop("PORTFOLIO_QUOTED", None)

                load_env_file(path)

                self.assertEqual(os.environ["PORTFOLIO_NEW_KEY"], "from-file")
                self.assertEqual(
                    os.environ["PORTFOLIO_EXISTING_KEY"], "from-environment"
                )
                self.assertEqual(os.environ["PORTFOLIO_QUOTED"], "two words")

    def test_missing_file_is_ignored(self):
        with tempfile.TemporaryDirectory() as directory:
            load_env_file(Path(directory) / "missing.env")
