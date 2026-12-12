from datetime import date

from django.test import override_settings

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


class SkillApiTests(MediaTestCase):
    def test_categories_group_skills_in_declared_order(self):
        data = SkillCategory.objects.create(
            name="Data", slug="data", order=1
        )
        backend = SkillCategory.objects.create(
            name="Backend", slug="backend", order=0
        )
        Skill.objects.create(category=backend, name="Django", order=1)
        Skill.objects.create(category=backend, name="Python", order=0)
        Skill.objects.create(category=data, name="PostgreSQL", order=0)

        response = self.client.get("/api/skill-categories/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            [
                {
                    "name": "Backend",
                    "slug": "backend",
                    "skills": [{"name": "Python"}, {"name": "Django"}],
                },
                {
                    "name": "Data",
                    "slug": "data",
                    "skills": [{"name": "PostgreSQL"}],
                },
            ],
        )


class ProjectCategoryApiTests(MediaTestCase):
    def test_categories_are_public_and_ordered(self):
        ProjectCategory.objects.create(name="Security", slug="security", order=1)
        ProjectCategory.objects.create(name="Backend", slug="backend", order=0)

        response = self.client.get("/api/project-categories/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            [
                {"name": "Backend", "slug": "backend"},
                {"name": "Security", "slug": "security"},
            ],
        )


class ProjectApiTests(MediaTestCase):
    def setUp(self):
        self.category = ProjectCategory.objects.create(
            name="Backend", slug="backend", order=0
        )
        self.security = ProjectCategory.objects.create(
            name="Security", slug="security", order=1
        )

    def test_list_is_anonymous_paginated_at_nine_and_caps_page_size_at_twenty_four(self):
        for index in range(12):
            create_project(
                self.category,
                title=f"Project {index}",
                order=index,
                is_featured=index % 2 == 0,
            )

        response = self.client.get("/api/projects/")
        capped = self.client.get("/api/projects/?page_size=999")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()["results"]), 9)
        self.assertEqual(response.json()["count"], 12)
        self.assertEqual(len(capped.json()["results"]), 12)

    def test_page_size_above_twenty_four_is_capped(self):
        for index in range(25):
            create_project(self.category, title=f"Project {index}")

        response = self.client.get("/api/projects/?page_size=999")

        self.assertEqual(response.status_code, 200)
        self.assertLessEqual(len(response.json()["results"]), 24)

    def test_category_and_featured_filters_are_exact(self):
        matching = create_project(
            self.category, title="Matching", is_featured=True
        )
        create_project(
            self.security, title="Other category", is_featured=True
        )
        create_project(
            self.category, title="Not featured", is_featured=False
        )

        category_response = self.client.get(
            "/api/projects/?category=backend"
        )
        featured_response = self.client.get(
            "/api/projects/?featured=true"
        )
        not_featured_response = self.client.get(
            "/api/projects/?featured=false"
        )

        self.assertEqual(
            [item["slug"] for item in category_response.json()["results"]],
            [matching.slug, "not-featured"],
        )
        self.assertEqual(
            {item["slug"] for item in featured_response.json()["results"]},
            {"matching", "other-category"},
        )
        self.assertEqual(
            [item["slug"] for item in not_featured_response.json()["results"]],
            ["not-featured"],
        )
        self.assertEqual(
            self.client.get("/api/projects/?category=unknown").json()["count"],
            0,
        )

    def test_list_order_is_order_then_year_then_title(self):
        third = create_project(
            self.category, title="Charlie", order=1, year=2025
        )
        second = create_project(
            self.category, title="Bravo", order=0, year=2024
        )
        first = create_project(
            self.category, title="Alpha", order=0, year=2025
        )

        response = self.client.get("/api/projects/")

        self.assertEqual(
            [item["slug"] for item in response.json()["results"]],
            [first.slug, second.slug, third.slug],
        )

    def test_detail_returns_nested_category_and_images(self):
        project = create_project(
            self.category,
            title="IdentityAI",
            live_url="",
            repo_url="https://github.com/example/identityai",
        )
        ProjectImage.objects.create(
            project=project,
            image=make_image(name="identityai-1.png"),
            alt_text="Verification form",
            caption="Proof request flow",
            order=0,
        )

        response = self.client.get("/api/projects/identityai/")

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(
            body["category"], {"name": "Backend", "slug": "backend"}
        )
        self.assertEqual(body["live_url"], None)
        self.assertEqual(
            body["images"][0]["alt_text"],
            "Verification form",
        )
        self.assertEqual(
            body["images"][0]["caption"],
            "Proof request flow",
        )
        self.assertIn("/media/projects/gallery/", body["images"][0]["image"])

    def test_unknown_project_slug_returns_contract_json_404(self):
        response = self.client.get("/api/projects/missing/")

        self.assertEqual(response.status_code, 404)
        self.assertEqual(
            response.json(),
            {"detail": "No Project matches the given query."},
        )

    def test_project_endpoints_reject_writes_with_json_405(self):
        project = create_project(self.category)
        for url in ("/api/projects/", f"/api/projects/{project.slug}/"):
            for method in ("post", "put", "patch", "delete"):
                with self.subTest(url=url, method=method):
                    response = getattr(self.client, method)(
                        url, data={}, content_type="application/json"
                    )
                    self.assertEqual(response.status_code, 405)
                    self.assertIn("detail", response.json())

    def test_project_list_does_not_fetch_categories_per_row(self):
        for index in range(3):
            create_project(self.category, title=f"Project {index}")

        with self.assertNumQueries(2):
            response = self.client.get("/api/projects/")

        self.assertEqual(response.status_code, 200)

    def test_project_detail_does_not_fetch_images_per_row(self):
        project = create_project(self.category)
        for index in range(3):
            ProjectImage.objects.create(
                project=project,
                image=make_image(name=f"gallery-{index}.png"),
                alt_text=f"Gallery image {index}",
            )

        with self.assertNumQueries(2):
            response = self.client.get(f"/api/projects/{project.slug}/")

        self.assertEqual(response.status_code, 200)


class CertificationApiTests(MediaTestCase):
    def test_certifications_return_contract_fields(self):
        Certification.objects.create(
            title="Software Engineer",
            issuer="HackerRank",
            issue_date=date(2026, 2, 14),
            credential_url="",
            is_featured=True,
        )

        with override_settings(ALLOWED_HOSTS=["testserver"]):
            response = self.client.get("/api/certifications/")

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body[0]["credential_url"], None)
        self.assertEqual(body[0]["file"], None)
        self.assertEqual(body[0]["file_type"], None)

    def test_certification_list_does_not_query_per_row(self):
        for index in range(3):
            Certification.objects.create(
                title=f"Certificate {index}",
                issuer="Issuer",
                issue_date=date(2026, 1, index + 1),
            )

        with self.assertNumQueries(1):
            response = self.client.get("/api/certifications/")

        self.assertEqual(response.status_code, 200)


class RemainingPortfolioApiTests(MediaTestCase):
    def test_education_experience_and_active_cvs(self):
        Education.objects.create(
            institution="Kantipur City College",
            degree="Bachelor of Engineering",
            field_of_study="Computer Engineering",
            location="Kathmandu",
            start_date=date(2022, 9, 1),
            is_current=True,
            description="Engineering studies",
        )
        Experience.objects.create(
            kind=Experience.Kind.INTERNSHIP,
            role="Backend Developer Intern",
            organization="Example",
            location="Remote",
            start_date=date(2025, 6, 1),
            end_date=date(2025, 9, 30),
            description="Built backend endpoints.",
            highlights=["Built REST endpoints"],
        )
        create_cv(title="Master CV", is_active=True)
        create_cv(title="Inactive CV", is_active=False)

        education = self.client.get("/api/education/")
        experience = self.client.get("/api/experience/")
        cvs = self.client.get("/api/cvs/")

        self.assertEqual(education.status_code, 200)
        self.assertEqual(education.json()[0]["is_current"], True)
        self.assertEqual(experience.status_code, 200)
        self.assertEqual(experience.json()[0]["kind"], "internship")
        self.assertEqual(cvs.status_code, 200)
        self.assertEqual(len(cvs.json()), 1)
        self.assertEqual(cvs.json()[0]["slug"], "master-cv")
        self.assertIn("/api/cvs/master-cv/download/", cvs.json()[0]["download_url"])
