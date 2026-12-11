from datetime import timedelta

from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.test import TestCase
from django.utils import timezone

from apps.core.models import ContactSubmission, Profile, SocialLink


def profile_data(**overrides):
    data = {
        "full_name": "Star Hang Songmi Limbu",
        "display_name": "Star Hang",
        "headline": "Backend & Full-Stack Engineer",
        "hero_intro": "I build backend systems and full-stack applications.",
        "about": "Final-year Computer Engineering student.",
        "email": "star@example.com",
    }
    data.update(overrides)
    return data


def contact_data(**overrides):
    data = {
        "name": "Recruiter Name",
        "email": "recruiter@example.com",
        "subject": "Backend role",
        "message": "We are hiring a backend engineer and would like to talk.",
    }
    data.update(overrides)
    return data


class ProfileTests(TestCase):
    def test_save_forces_primary_key_one(self):
        profile = Profile.objects.create(pk=99, **profile_data())

        self.assertEqual(profile.pk, 1)
        self.assertEqual(Profile.objects.count(), 1)

    def test_database_rejects_other_primary_keys(self):
        Profile.objects.create(**profile_data())

        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                Profile.objects.bulk_create(
                    [Profile(pk=2, **profile_data(full_name="Another Person"))]
                )

        self.assertEqual(Profile.objects.count(), 1)

    def test_hero_intro_has_a_320_character_limit(self):
        profile = Profile(**profile_data(hero_intro="x" * 321))

        with self.assertRaises(ValidationError) as context:
            profile.full_clean()

        self.assertIn("hero_intro", context.exception.message_dict)

    def test_string_representation(self):
        profile = Profile(**profile_data())

        self.assertEqual(str(profile), "Star Hang")


class SocialLinkTests(TestCase):
    def test_ordering_uses_order_then_primary_key(self):
        first = SocialLink.objects.create(
            platform=SocialLink.Platform.GITHUB,
            label="GitHub",
            url="https://github.com/starhanglimbu62",
            order=1,
        )
        second = SocialLink.objects.create(
            platform=SocialLink.Platform.LINKEDIN,
            label="LinkedIn",
            url="https://www.linkedin.com/in/example",
            order=0,
        )

        self.assertEqual(list(SocialLink.objects.all()), [second, first])

    def test_string_representation(self):
        link = SocialLink(
            platform=SocialLink.Platform.GITHUB,
            label="GitHub",
            url="https://github.com/starhanglimbu62",
        )

        self.assertEqual(str(link), "GitHub")


class ContactSubmissionTests(TestCase):
    def test_valid_submission_passes_validation(self):
        submission = ContactSubmission(**contact_data())

        submission.full_clean()

    def test_lengths_are_validated(self):
        submission = ContactSubmission(
            name="A",
            email="not-an-email",
            subject="Hi",
            message="Too short",
        )

        with self.assertRaises(ValidationError) as context:
            submission.full_clean()

        errors = context.exception.message_dict
        self.assertIn("name", errors)
        self.assertIn("email", errors)
        self.assertIn("subject", errors)
        self.assertIn("message", errors)

    def test_ordering_is_newest_first(self):
        older = ContactSubmission.objects.create(**contact_data(subject="Older"))
        newer = ContactSubmission.objects.create(**contact_data(subject="Newer"))
        ContactSubmission.objects.filter(pk=older.pk).update(
            created_at=timezone.now() - timedelta(days=1)
        )

        self.assertEqual(list(ContactSubmission.objects.all()), [newer, older])

    def test_string_representation(self):
        submission = ContactSubmission(
            **contact_data(name="Recruiter", subject="Backend role")
        )

        self.assertEqual(str(submission), "Recruiter: Backend role")
