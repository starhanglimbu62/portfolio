from unittest.mock import patch

from django.contrib import admin
from django.contrib.auth import get_user_model
from django.test import RequestFactory, TestCase

from apps.core.admin import ContactSubmissionAdmin, ProfileAdmin
from apps.core.models import ContactSubmission, Profile, SocialLink
from apps.core.tests.test_models import contact_data, profile_data


def admin_request(user=None):
    request = RequestFactory().get("/admin/")
    request.user = user
    return request


class AdminRegistrationTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="admin",
            password="test-password",
            is_staff=True,
            is_superuser=True,
        )
        self.request = admin_request(self.user)

    def test_core_models_are_registered(self):
        for model in (Profile, SocialLink, ContactSubmission):
            with self.subTest(model=model.__name__):
                self.assertIn(model, admin.site._registry)

    def test_profile_is_a_singleton_in_admin(self):
        model_admin = ProfileAdmin(Profile, admin.site)
        profile = Profile.objects.create(**profile_data())

        self.assertFalse(model_admin.has_add_permission(self.request))
        self.assertFalse(model_admin.has_delete_permission(self.request, profile))

    def test_profile_can_be_added_before_it_exists(self):
        model_admin = ProfileAdmin(Profile, admin.site)

        self.assertTrue(model_admin.has_add_permission(self.request))

    def test_profile_add_still_requires_the_model_permission(self):
        model_admin = ProfileAdmin(Profile, admin.site)
        staff = get_user_model().objects.create_user(
            username="staff",
            password="test-password",
            is_staff=True,
        )

        self.assertFalse(model_admin.has_add_permission(admin_request(staff)))

    def test_social_links_are_ordered_and_editable_in_the_list(self):
        model_admin = admin.site._registry[SocialLink]

        self.assertIn("order", model_admin.list_editable)
        self.assertIn("is_active", model_admin.list_editable)
        self.assertEqual(model_admin.search_fields, ("label", "url"))

    def test_contact_submissions_cannot_be_added_and_are_read_only(self):
        model_admin = ContactSubmissionAdmin(ContactSubmission, admin.site)

        self.assertFalse(model_admin.has_add_permission(self.request))
        for field in ("name", "email", "subject", "message", "created_at"):
            with self.subTest(field=field):
                self.assertIn(field, model_admin.readonly_fields)


class ContactSubmissionActionTests(TestCase):
    def setUp(self):
        self.model_admin = ContactSubmissionAdmin(ContactSubmission, admin.site)
        self.request = RequestFactory().post("/admin/")
        self.submissions = [
            ContactSubmission.objects.create(**contact_data(subject="First")),
            ContactSubmission.objects.create(**contact_data(subject="Second")),
        ]

    def test_mark_read_updates_the_selected_submissions(self):
        with patch.object(self.model_admin, "message_user") as message_user:
            self.model_admin.mark_read(
                self.request, ContactSubmission.objects.all()
            )

        self.assertEqual(
            ContactSubmission.objects.filter(is_read=True).count(), 2
        )
        message_user.assert_called_once()

    def test_mark_unread_updates_the_selected_submissions(self):
        ContactSubmission.objects.update(is_read=True)

        with patch.object(self.model_admin, "message_user") as message_user:
            self.model_admin.mark_unread(
                self.request, ContactSubmission.objects.all()
            )

        self.assertEqual(
            ContactSubmission.objects.filter(is_read=False).count(), 2
        )
        message_user.assert_called_once()
