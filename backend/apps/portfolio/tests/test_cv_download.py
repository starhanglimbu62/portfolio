from tests.helpers import MediaTestCase, create_cv


class CVDownloadTests(MediaTestCase):
    def test_active_cv_downloads_as_pdf_attachment(self):
        create_cv(
            title="Backend CV",
            slug="backend",
            version="1.2",
        )

        response = self.client.get("/api/cvs/backend/download/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/pdf")
        self.assertEqual(
            response["Content-Disposition"],
            'attachment; filename="backend-cv-v1.2.pdf"',
        )

    def test_inactive_cv_returns_json_404(self):
        create_cv(title="Inactive CV", slug="inactive", is_active=False)

        response = self.client.get("/api/cvs/inactive/download/")

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response["Content-Type"], "application/json")
        self.assertEqual(response.json(), {"detail": "CV is not available."})

    def test_missing_cv_returns_json_404(self):
        response = self.client.get("/api/cvs/missing/download/")

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response["Content-Type"], "application/json")
        self.assertEqual(response.json(), {"detail": "CV is not available."})
