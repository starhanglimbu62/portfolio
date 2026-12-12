from django.conf import settings
from django.core.cache import cache
from django.test import TestCase, override_settings

from apps.core.models import ContactSubmission, Profile, SocialLink


class ProfileApiTests(TestCase):
    def test_profile_returns_the_singleton_contract(self):
        profile = Profile.objects.create(
            full_name="Star Hang Songmi Limbu",
            display_name="Star Hang",
            headline="Backend & Full-Stack Engineer",
            hero_intro="I build backend systems and full-stack applications.",
            about="Final-year Computer Engineering student.",
            philosophy="Build clear, dependable systems.",
            current_focus="Django and AI-integrated software.",
            career_interests="Backend and full-stack engineering.",
            location="Nepal",
            email="star@example.com",
            availability_status=Profile.Availability.OPEN,
            availability_note="Open to backend and full-stack roles",
        )

        response = self.client.get("/api/profile/")

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(
            {
                key: body[key]
                for key in (
                    "full_name",
                    "display_name",
                    "headline",
                    "hero_intro",
                    "about",
                    "philosophy",
                    "current_focus",
                    "career_interests",
                    "location",
                    "email",
                    "availability",
                    "portrait",
                )
            },
            {
                "full_name": "Star Hang Songmi Limbu",
                "display_name": "Star Hang",
                "headline": "Backend & Full-Stack Engineer",
                "hero_intro": "I build backend systems and full-stack applications.",
                "about": "Final-year Computer Engineering student.",
                "philosophy": "Build clear, dependable systems.",
                "current_focus": "Django and AI-integrated software.",
                "career_interests": "Backend and full-stack engineering.",
                "location": "Nepal",
                "email": "star@example.com",
                "availability": {
                    "status": "open",
                    "note": "Open to backend and full-stack roles",
                },
                "portrait": None,
            },
        )
        self.assertIn("updated_at", body)
        self.assertEqual(response["Cache-Control"], "no-cache")

    def test_missing_profile_returns_contract_404(self):
        response = self.client.get("/api/profile/")

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json(), {"detail": "Profile is not configured."})
        self.assertEqual(response["Content-Type"], "application/json")

    def test_profile_rejects_writes_with_json_405(self):
        for method in ("post", "put", "patch", "delete"):
            with self.subTest(method=method):
                response = getattr(self.client, method)(
                    "/api/profile/", data={}, content_type="application/json"
                )
                self.assertEqual(response.status_code, 405)
                self.assertIn("detail", response.json())


class SocialLinkApiTests(TestCase):
    def test_returns_only_active_links_in_order(self):
        SocialLink.objects.create(
            platform=SocialLink.Platform.GITHUB,
            label="GitHub",
            url="https://github.com/starhanglimbu62",
            icon_key="github",
            order=2,
        )
        SocialLink.objects.create(
            platform=SocialLink.Platform.LINKEDIN,
            label="LinkedIn",
            url="https://www.linkedin.com/in/example",
            icon_key="linkedin",
            order=1,
        )
        SocialLink.objects.create(
            platform=SocialLink.Platform.X,
            label="Hidden",
            url="https://x.com/example",
            is_active=False,
            order=0,
        )

        response = self.client.get("/api/social-links/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            [
                {
                    "platform": "linkedin",
                    "label": "LinkedIn",
                    "url": "https://www.linkedin.com/in/example",
                    "icon_key": "linkedin",
                },
                {
                    "platform": "github",
                    "label": "GitHub",
                    "url": "https://github.com/starhanglimbu62",
                    "icon_key": "github",
                },
            ],
        )


class ContactApiTests(TestCase):
    def setUp(self):
        cache.clear()

    def valid_payload(self, **overrides):
        payload = {
            "name": "Recruiter Name",
            "email": "recruiter@example.com",
            "subject": "Backend role",
            "message": "We are hiring a backend engineer and would like to talk.",
            "website": "",
        }
        payload.update(overrides)
        return payload

    def test_accepts_and_persists_a_valid_submission(self):
        response = self.client.post(
            "/api/contact/",
            data=self.valid_payload(),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(
            response.json(),
            {"detail": "Message received."},
        )
        submission = ContactSubmission.objects.get()
        self.assertEqual(submission.name, "Recruiter Name")
        self.assertFalse(submission.is_read)

    def test_contact_throttle_uses_a_shared_filesystem_cache(self):
        self.assertEqual(
            settings.CACHES["default"]["BACKEND"],
            "django.core.cache.backends.filebased.FileBasedCache",
        )
        self.assertEqual(
            settings.CACHES["default"]["LOCATION"],
            str(settings.BASE_DIR / "cache"),
        )

    @override_settings(DJANGO_TRUST_X_FORWARDED_FOR=True)
    def test_production_throttle_uses_edge_overwritten_real_ip(self):
        response = self.client.post(
            "/api/contact/",
            data=self.valid_payload(),
            content_type="application/json",
            HTTP_X_REAL_IP="198.51.100.25",
            REMOTE_ADDR="10.0.0.2",
        )

        self.assertEqual(response.status_code, 201)
        self.assertIsNotNone(
            cache.get("contact-throttle:198.51.100.25")
        )

    def test_validates_lengths_and_email_as_field_errors(self):
        response = self.client.post(
            "/api/contact/",
            data=self.valid_payload(
                name="A",
                email="not-an-email",
                subject="Hi",
                message="Too short",
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        body = response.json()
        self.assertIn("name", body)
        self.assertIn("email", body)
        self.assertIn("subject", body)
        self.assertIn("message", body)

    def test_rejects_nonempty_honeypot_without_persisting(self):
        response = self.client.post(
            "/api/contact/",
            data=self.valid_payload(website="https://spam.example"),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.json(),
            {"detail": "Unable to submit this form."},
        )
        from apps.core.models import ContactSubmission

        self.assertFalse(ContactSubmission.objects.exists())

    def test_honeypot_is_required(self):
        payload = self.valid_payload()
        del payload["website"]

        response = self.client.post(
            "/api/contact/",
            data=payload,
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("website", response.json())

    def test_accepts_five_submissions_and_throttles_the_sixth(self):
        for attempt in range(5):
            response = self.client.post(
                "/api/contact/",
                data=self.valid_payload(
                    email=f"recruiter{attempt}@example.com",
                ),
                content_type="application/json",
                REMOTE_ADDR="203.0.113.10",
            )
            self.assertEqual(response.status_code, 201)

        from apps.core.models import ContactSubmission

        self.assertEqual(ContactSubmission.objects.count(), 5)
        self.assertEqual(
            len(cache.get("contact-throttle:203.0.113.10", [])),
            5,
        )

        response = self.client.post(
            "/api/contact/",
            data=self.valid_payload(),
            content_type="application/json",
            REMOTE_ADDR="203.0.113.10",
        )

        self.assertEqual(response.status_code, 429)
        detail = response.json()["detail"]
        self.assertTrue(detail.startswith("Request was throttled."))
        self.assertIn("Expected available in ", detail)

    def test_does_not_store_or_return_private_network_fields(self):
        response = self.client.post(
            "/api/contact/",
            data=self.valid_payload(),
            content_type="application/json",
            REMOTE_ADDR="203.0.113.20",
            HTTP_USER_AGENT="Test Browser",
        )

        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertNotIn("ip_address", body)
        self.assertNotIn("user_agent", body)

        from apps.core.models import ContactSubmission

        model_fields = {
            field.name for field in ContactSubmission._meta.get_fields()
        }
        self.assertNotIn("ip_address", model_fields)
        self.assertNotIn("user_agent", model_fields)

    def test_rejects_other_methods_with_json_405(self):
        for method in ("get", "put", "patch", "delete"):
            with self.subTest(method=method):
                response = getattr(self.client, method)(
                    "/api/contact/", data={}, content_type="application/json"
                )
                self.assertEqual(response.status_code, 405)
                self.assertIn("detail", response.json())
