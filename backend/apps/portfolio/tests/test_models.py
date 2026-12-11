from datetime import date, timedelta

from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.db.models.deletion import ProtectedError
from django.utils import timezone

from apps.portfolio.models import (
    Certification,
    CVDocument,
    Education,
    Experience,
    Project,
    ProjectCategory,
    ProjectImage,
    Skill,
    SkillCategory,
)
from tests.helpers import MediaTestCase, create_cv, create_project, make_image


class SlugTests(MediaTestCase):
    def test_project_slugs_are_generated_and_collisions_are_suffixed(self):
        category = ProjectCategory.objects.create(name="AI")
        first = create_project(category, title="Identity AI")
        second = create_project(category, title="Identity AI")

        self.assertEqual(first.slug, "identity-ai")
        self.assertEqual(second.slug, "identity-ai-2")

    def test_existing_category_slug_survives_a_name_change(self):
        category = ProjectCategory.objects.create(name="Backend", slug="custom-backend")
        category.name = "Backend Engineering"
        category.save()
        category.refresh_from_db()

        self.assertEqual(category.slug, "custom-backend")

    def test_skill_category_slug_is_generated(self):
        category = SkillCategory.objects.create(name="AI and Machine Learning")

        self.assertEqual(category.slug, "ai-and-machine-learning")

    def test_cv_slugs_are_generated_and_collisions_are_suffixed(self):
        first = create_cv(title="Master CV")
        second = create_cv(title="Master CV")

        self.assertEqual(first.slug, "master-cv")
        self.assertEqual(second.slug, "master-cv-2")


class SkillTests(MediaTestCase):
    def test_skill_names_are_unique_inside_a_category(self):
        category = SkillCategory.objects.create(name="Backend")
        Skill.objects.create(category=category, name="Django")

        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                Skill.objects.create(category=category, name="Django")

    def test_the_same_name_is_allowed_in_another_category(self):
        backend = SkillCategory.objects.create(name="Backend")
        data = SkillCategory.objects.create(name="Data")
        Skill.objects.create(category=backend, name="Python")
        Skill.objects.create(category=data, name="Python")

        self.assertEqual(Skill.objects.count(), 2)

    def test_ordering_uses_order_then_name(self):
        category = SkillCategory.objects.create(name="Backend")
        second = Skill.objects.create(category=category, name="Zeta", order=1)
        first = Skill.objects.create(category=category, name="Alpha", order=0)

        self.assertEqual(list(Skill.objects.all()), [first, second])

    def test_string_representation(self):
        category = SkillCategory.objects.create(name="Backend")
        skill = Skill(category=category, name="Django")

        self.assertEqual(str(skill), "Django (Backend)")


class ProjectTests(MediaTestCase):
    def test_json_lists_are_trimmed(self):
        project = create_project()
        project.features = ["  Django  ", "REST API"]
        project.tech_stack = [" PostgreSQL ", "Docker"]

        project.full_clean()

        self.assertEqual(project.features, ["Django", "REST API"])
        self.assertEqual(project.tech_stack, ["PostgreSQL", "Docker"])

    def test_duplicate_features_are_rejected(self):
        project = create_project()
        project.features = ["Django", " Django "]

        with self.assertRaises(ValidationError) as context:
            project.full_clean()

        self.assertIn("features", context.exception.message_dict)

    def test_features_must_be_strings(self):
        project = create_project()
        project.features = ["Django", 1]

        with self.assertRaises(ValidationError) as context:
            project.full_clean()

        self.assertIn("features", context.exception.message_dict)

    def test_features_are_limited_to_twelve_items(self):
        project = create_project()
        project.features = [f"Feature {index}" for index in range(13)]

        with self.assertRaises(ValidationError) as context:
            project.full_clean()

        self.assertIn("features", context.exception.message_dict)

    def test_tech_stack_is_limited_to_twenty_items(self):
        project = create_project()
        project.tech_stack = [f"Tool {index}" for index in range(21)]

        with self.assertRaises(ValidationError) as context:
            project.full_clean()

        self.assertIn("tech_stack", context.exception.message_dict)

    def test_year_must_be_within_the_supported_range(self):
        project = create_project()

        for year in (1999, timezone.localdate().year + 2):
            with self.subTest(year=year):
                project.year = year
                with self.assertRaises(ValidationError) as context:
                    project.full_clean()
                self.assertIn("year", context.exception.message_dict)

    def test_ordering_uses_order_then_newest_year(self):
        first = create_project(title="First", year=2025, order=1)
        second = create_project(title="Second", year=2024, order=0)
        third = create_project(title="Third", year=2025, order=0)

        self.assertEqual(list(Project.objects.all()), [third, second, first])

    def test_category_deletion_is_protected(self):
        category = ProjectCategory.objects.create(name="Backend")
        create_project(category)

        with self.assertRaises(ProtectedError):
            category.delete()

    def test_gallery_images_cascade_with_the_project(self):
        project = create_project()
        image = ProjectImage.objects.create(
            project=project,
            image=make_image(name="gallery.png"),
            alt_text="Project dashboard",
        )

        project.delete()

        self.assertFalse(ProjectImage.objects.filter(pk=image.pk).exists())

    def test_gallery_alt_text_is_required(self):
        project = create_project()
        image = ProjectImage(project=project, image=make_image(), alt_text="")

        with self.assertRaises(ValidationError) as context:
            image.full_clean()

        self.assertIn("alt_text", context.exception.message_dict)

    def test_string_representation(self):
        project = create_project(title="Book API")

        self.assertEqual(str(project), "Book API")


class CertificationTests(MediaTestCase):
    def test_expiry_date_cannot_precede_issue_date(self):
        certification = Certification(
            title="AWS Cloud Practitioner",
            issuer="AWS",
            issue_date=date(2026, 1, 10),
            expiry_date=date(2026, 1, 9),
        )

        with self.assertRaises(ValidationError) as context:
            certification.full_clean()

        self.assertIn("expiry_date", context.exception.message_dict)

    def test_equal_issue_and_expiry_dates_are_allowed(self):
        certification = Certification(
            title="AWS Cloud Practitioner",
            issuer="AWS",
            issue_date=date(2026, 1, 10),
            expiry_date=date(2026, 1, 10),
        )

        certification.full_clean()

    def test_string_representation(self):
        certification = Certification(
            title="Software Engineer",
            issuer="HackerRank",
            issue_date=date(2026, 2, 14),
        )

        self.assertEqual(str(certification), "Software Engineer")


class EducationTests(MediaTestCase):
    def test_end_date_cannot_precede_start_date(self):
        education = Education(
            institution="Kantipur City College",
            degree="Bachelor of Engineering",
            start_date=date(2022, 9, 1),
            end_date=date(2021, 6, 1),
        )

        with self.assertRaises(ValidationError) as context:
            education.full_clean()

        self.assertIn("end_date", context.exception.message_dict)

    def test_current_entries_cannot_have_an_end_date(self):
        education = Education(
            institution="Kantipur City College",
            degree="Bachelor of Engineering",
            start_date=date(2022, 9, 1),
            end_date=date(2026, 6, 1),
            is_current=True,
        )

        with self.assertRaises(ValidationError) as context:
            education.full_clean()

        self.assertIn("end_date", context.exception.message_dict)

    def test_current_entry_without_an_end_date_is_valid(self):
        education = Education(
            institution="Kantipur City College",
            degree="Bachelor of Engineering",
            start_date=date(2022, 9, 1),
            is_current=True,
        )

        education.full_clean()

    def test_string_representation(self):
        education = Education(
            institution="Kantipur City College",
            degree="Bachelor of Engineering",
        )

        self.assertEqual(str(education), "Bachelor of Engineering, Kantipur City College")


class ExperienceTests(MediaTestCase):
    def experience(self, **overrides):
        data = {
            "kind": Experience.Kind.INTERNSHIP,
            "role": "Backend Developer Intern",
            "organization": "Example",
            "start_date": date(2025, 6, 1),
            "end_date": date(2025, 9, 30),
            "description": "Built backend endpoints and tests.",
            "highlights": ["Built REST endpoints"],
        }
        data.update(overrides)
        return Experience(**data)

    def test_end_date_cannot_precede_start_date(self):
        experience = self.experience(end_date=date(2025, 5, 1))

        with self.assertRaises(ValidationError) as context:
            experience.full_clean()

        self.assertIn("end_date", context.exception.message_dict)

    def test_current_entries_cannot_have_an_end_date(self):
        experience = self.experience(is_current=True)

        with self.assertRaises(ValidationError) as context:
            experience.full_clean()

        self.assertIn("end_date", context.exception.message_dict)

    def test_highlights_are_validated(self):
        experience = self.experience(highlights=["Built APIs", " Built APIs "])

        with self.assertRaises(ValidationError) as context:
            experience.full_clean()

        self.assertIn("highlights", context.exception.message_dict)

    def test_highlights_are_limited_to_eight_items(self):
        experience = self.experience(
            highlights=[f"Highlight {index}" for index in range(9)]
        )

        with self.assertRaises(ValidationError) as context:
            experience.full_clean()

        self.assertIn("highlights", context.exception.message_dict)

    def test_kind_must_be_a_valid_choice(self):
        experience = self.experience(kind="volunteering")

        with self.assertRaises(ValidationError) as context:
            experience.full_clean()

        self.assertIn("kind", context.exception.message_dict)

    def test_valid_current_entry_passes(self):
        experience = self.experience(end_date=None, is_current=True)

        experience.full_clean()

    def test_string_representation(self):
        self.assertEqual(
            str(self.experience()),
            "Backend Developer Intern, Example",
        )


class OrderingTests(MediaTestCase):
    def test_certifications_order_by_order_then_newest_issue_date(self):
        first = Certification.objects.create(
            title="First", issuer="Issuer", issue_date=date(2025, 1, 1), order=1
        )
        second = Certification.objects.create(
            title="Second", issuer="Issuer", issue_date=date(2026, 1, 1), order=0
        )
        third = Certification.objects.create(
            title="Third", issuer="Issuer", issue_date=date(2025, 6, 1), order=0
        )

        self.assertEqual(list(Certification.objects.all()), [second, third, first])

    def test_cv_documents_order_by_order_then_title(self):
        second = create_cv(title="Zeta CV", order=0)
        first = create_cv(title="Alpha CV", order=0)
        last = create_cv(title="Aardvark CV", order=1)

        self.assertEqual(list(CVDocument.objects.all()), [first, second, last])

    def test_education_orders_by_order_then_newest_start_date(self):
        first = Education.objects.create(
            institution="A",
            degree="Degree",
            start_date=date(2020, 1, 1),
            order=1,
        )
        second = Education.objects.create(
            institution="B",
            degree="Degree",
            start_date=date(2024, 1, 1),
            order=0,
        )
        third = Education.objects.create(
            institution="C",
            degree="Degree",
            start_date=date(2022, 1, 1),
            order=0,
        )

        self.assertEqual(list(Education.objects.all()), [second, third, first])

    def test_experience_orders_by_order_then_newest_start_date(self):
        first = Experience.objects.create(
            kind=Experience.Kind.WORK,
            role="A",
            organization="Org",
            start_date=date(2020, 1, 1),
            description="Description",
            order=1,
        )
        second = Experience.objects.create(
            kind=Experience.Kind.WORK,
            role="B",
            organization="Org",
            start_date=date(2024, 1, 1),
            description="Description",
            order=0,
        )
        third = Experience.objects.create(
            kind=Experience.Kind.WORK,
            role="C",
            organization="Org",
            start_date=date(2022, 1, 1),
            description="Description",
            order=0,
        )

        self.assertEqual(list(Experience.objects.all()), [second, third, first])


class CVDocumentTests(MediaTestCase):
    def test_file_is_required(self):
        document = CVDocument(
            title="Master CV",
            description="Complete profile.",
            target_role="All roles",
            version="1.0",
        )

        with self.assertRaises(ValidationError) as context:
            document.full_clean()

        self.assertIn("file", context.exception.message_dict)

    def test_string_representation(self):
        document = create_cv(title="Master CV")

        self.assertEqual(str(document), "Master CV")
