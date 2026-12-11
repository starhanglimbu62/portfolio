from unittest import mock

from django.db import DatabaseError, connection
from django.test import TestCase


class HealthEndpointTests(TestCase):
    def test_reports_ok_and_disables_caching(self):
        response = self.client.get("/api/health/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})
        self.assertEqual(response["Cache-Control"], "no-store")
        self.assertEqual(response["Content-Type"], "application/json")

    def test_runs_on_postgresql(self):
        self.assertEqual(connection.vendor, "postgresql")

    def test_rejects_writes_with_json(self):
        response = self.client.post(
            "/api/health/", data={}, content_type="application/json"
        )

        self.assertEqual(response.status_code, 405)
        self.assertEqual(response.json(), {"detail": 'Method "POST" not allowed.'})

    def test_reports_unavailable_when_the_database_fails(self):
        failing_connection = mock.MagicMock()
        failing_connection.cursor.side_effect = DatabaseError("database is down")

        with mock.patch("apps.core.views.connection", failing_connection):
            response = self.client.get("/api/health/")

        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json(), {"status": "unavailable"})
        self.assertEqual(response["Cache-Control"], "no-store")
