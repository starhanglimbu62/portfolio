"""Shared helpers for the test suite. Not used by production code."""

import shutil
import tempfile
from io import BytesIO

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from PIL import Image

from apps.portfolio.models import CVDocument, Project, ProjectCategory

PDF_BYTES = b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n"


class MediaTestCase(TestCase):
    """Use an isolated media root so tests never write into backend/media."""

    @classmethod
    def setUpClass(cls):
        cls._media_root = tempfile.mkdtemp(prefix="portfolio-test-media-")
        cls._media_override = override_settings(MEDIA_ROOT=cls._media_root)
        cls._media_override.enable()
        super().setUpClass()

    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        cls._media_override.disable()
        shutil.rmtree(cls._media_root, ignore_errors=True)


def make_image(
    name: str = "screenshot.png",
    size: tuple[int, int] = (32, 24),
    image_format: str = "PNG",
    content_type: str = "image/png",
) -> SimpleUploadedFile:
    buffer = BytesIO()
    Image.new("RGB", size, "white").save(buffer, format=image_format)
    return SimpleUploadedFile(name, buffer.getvalue(), content_type=content_type)


def make_pdf(name: str = "document.pdf", content: bytes = PDF_BYTES):
    return SimpleUploadedFile(name, content, content_type="application/pdf")


def create_project(category=None, **overrides):
    if category is None:
        category, _ = ProjectCategory.objects.get_or_create(name="Backend")

    data = {
        "title": "Book API",
        "tagline": "A REST API for managing books",
        "summary": "A production-minded API with authentication and throttling.",
        "problem": "The project needed a predictable, documented HTTP interface.",
        "contribution": "Designed the schema, endpoints, permissions, and tests.",
        "features": ["JWT authentication", "Request throttling"],
        "architecture": "Django REST Framework, PostgreSQL, Redis, Docker.",
        "tech_stack": ["Django", "DRF", "PostgreSQL"],
        "year": 2025,
        "cover_image": make_image(name="cover.png"),
    }
    data.update(overrides)
    return Project.objects.create(category=category, **data)


def create_cv(**overrides):
    data = {
        "title": "Master CV",
        "description": "Complete professional profile.",
        "target_role": "All roles",
        "file": make_pdf(),
        "version": "1.0",
    }
    data.update(overrides)
    return CVDocument.objects.create(**data)
