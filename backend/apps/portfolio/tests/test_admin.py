from datetime import date

from django.contrib import admin

from apps.portfolio.admin import ProjectAdmin, ProjectImageInline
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


class PortfolioAdminRegistrationTests(MediaTestCase):
    def test_all_portfolio_models_are_registered(self):
        models = [
            SkillCategory,
            Skill,
            ProjectCategory,
            Project,
            Certification,
            Education,
            Experience,
            CVDocument,
        ]

        for model in models:
            with self.subTest(model=model.__name__):
                self.assertIn(model, admin.site._registry)

    def test_project_admin_uses_the_gallery_inline_and_editable_order(self):
        model_admin = ProjectAdmin(Project, admin.site)

        self.assertIn(ProjectImageInline, model_admin.inlines)
        self.assertIn("order", model_admin.list_editable)
        self.assertIn("is_featured", model_admin.list_editable)
        self.assertIn("category", model_admin.list_filter)
        self.assertEqual(model_admin.list_select_related, ("category",))

    def test_skill_admin_preloads_categories(self):
        model_admin = admin.site._registry[Skill]

        self.assertEqual(model_admin.list_select_related, ("category",))

    def test_slug_forms_are_prepopulated(self):
        for model in (SkillCategory, ProjectCategory, Project, CVDocument):
            with self.subTest(model=model.__name__):
                model_admin = admin.site._registry[model]
                self.assertTrue(model_admin.prepopulated_fields)


class ProjectImageInlineTests(MediaTestCase):
    def setUp(self):
        self.inline = ProjectImageInline(Project, admin.site)
        self.project = create_project(category=ProjectCategory.objects.create(name="AI"))

    def test_missing_image_renders_a_dash(self):
        image = ProjectImage(project=self.project, alt_text="Placeholder")

        self.assertEqual(self.inline.thumbnail(image), "—")

    def test_existing_image_renders_a_thumbnail(self):
        image = ProjectImage.objects.create(
            project=self.project,
            image=make_image(name="dashboard.png"),
            alt_text="Dashboard",
        )

        rendered = str(self.inline.thumbnail(image))

        self.assertIn("<img", rendered)
        self.assertIn(image.image.url, rendered)


class AdminFileLinkTests(MediaTestCase):
    def test_missing_certificate_file_renders_a_dash(self):
        model_admin = admin.site._registry[Certification]
        certification = Certification(
            title="Certificate", issuer="Issuer", issue_date=date(2026, 1, 1)
        )

        self.assertEqual(model_admin.file_link(certification), "—")

    def test_certificate_file_link_contains_the_filename(self):
        model_admin = admin.site._registry[Certification]
        certification = Certification.objects.create(
            title="Certificate",
            issuer="Issuer",
            issue_date=date(2026, 1, 1),
            file=make_image(name="certificate.png"),
        )

        rendered = str(model_admin.file_link(certification))

        self.assertIn("certificate", rendered)
        self.assertIn(certification.file.url, rendered)

    def test_cv_file_link_contains_the_filename(self):
        model_admin = admin.site._registry[CVDocument]
        document = create_cv(title="Backend CV")

        rendered = str(model_admin.file_link(document))

        self.assertIn(document.file.url, rendered)
