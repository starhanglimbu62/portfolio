from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase

from apps.core.validators import (
    validate_certificate_file,
    validate_cv_pdf,
    validate_portrait_image,
    validate_project_image,
)
from tests.helpers import PDF_BYTES, make_image, make_pdf


class ImageValidatorTests(SimpleTestCase):
    def test_valid_png_passes(self):
        validate_portrait_image(make_image())

    def test_valid_jpeg_passes(self):
        validate_portrait_image(
            make_image(name="portrait.jpg", image_format="JPEG", content_type="image/jpeg")
        )

    def test_valid_webp_passes(self):
        validate_project_image(
            make_image(name="cover.webp", image_format="WEBP", content_type="image/webp")
        )

    def test_svg_is_rejected_by_extension(self):
        file = SimpleUploadedFile(
            "logo.svg", b"<svg></svg>", content_type="image/svg+xml"
        )

        with self.assertRaisesMessage(ValidationError, "JPG, PNG, or WebP"):
            validate_portrait_image(file)

    def test_corrupt_image_is_rejected(self):
        file = SimpleUploadedFile("fake.png", b"not an image", content_type="image/png")

        with self.assertRaisesMessage(ValidationError, "not a valid image"):
            validate_portrait_image(file)

    def test_mismatched_content_type_is_rejected(self):
        file = make_image(content_type="text/plain")

        with self.assertRaisesMessage(ValidationError, "unsupported content type"):
            validate_portrait_image(file)

    def test_oversized_dimensions_are_rejected(self):
        file = make_image(size=(6001, 10))

        with self.assertRaisesMessage(ValidationError, "at most 6000 pixels"):
            validate_portrait_image(file)

    def test_portrait_size_limit_is_two_megabytes(self):
        file = make_image()
        oversized = SimpleUploadedFile(
            "large.png",
            file.read() + b"\0" * (2 * 1024 * 1024),
            content_type="image/png",
        )

        with self.assertRaisesMessage(ValidationError, "2 MB or smaller"):
            validate_portrait_image(oversized)

    def test_project_image_size_limit_is_three_megabytes(self):
        file = make_image()
        oversized = SimpleUploadedFile(
            "large.png",
            file.read() + b"\0" * (3 * 1024 * 1024),
            content_type="image/png",
        )

        with self.assertRaisesMessage(ValidationError, "3 MB or smaller"):
            validate_project_image(oversized)

    def test_file_pointer_is_returned_to_the_start(self):
        file = make_image()

        validate_portrait_image(file)
        file.seek(0)

        self.assertTrue(file.read(8).startswith(b"\x89PNG"))


class PdfValidatorTests(SimpleTestCase):
    def test_valid_pdf_passes(self):
        validate_cv_pdf(make_pdf())

    def test_invalid_pdf_header_is_rejected(self):
        file = make_pdf(content=b"not a pdf")

        with self.assertRaisesMessage(ValidationError, "not a valid PDF"):
            validate_cv_pdf(file)

    def test_non_pdf_extension_is_rejected(self):
        file = SimpleUploadedFile(
            "cv.txt", PDF_BYTES, content_type="application/pdf"
        )

        with self.assertRaisesMessage(ValidationError, "must be a PDF"):
            validate_cv_pdf(file)

    def test_pdf_content_type_is_checked(self):
        file = SimpleUploadedFile("cv.pdf", PDF_BYTES, content_type="text/plain")

        with self.assertRaisesMessage(ValidationError, "unsupported content type"):
            validate_cv_pdf(file)

    def test_pdf_size_limit_is_five_megabytes(self):
        file = SimpleUploadedFile(
            "cv.pdf",
            PDF_BYTES + b"\0" * (5 * 1024 * 1024),
            content_type="application/pdf",
        )

        with self.assertRaisesMessage(ValidationError, "5 MB or smaller"):
            validate_cv_pdf(file)


class CertificateValidatorTests(SimpleTestCase):
    def test_image_certificate_passes(self):
        validate_certificate_file(
            make_image(name="certificate.jpg", image_format="JPEG", content_type="image/jpeg")
        )

    def test_pdf_certificate_passes(self):
        validate_certificate_file(make_pdf(name="certificate.pdf"))

    def test_svg_certificate_is_rejected(self):
        file = SimpleUploadedFile(
            "certificate.svg", b"<svg></svg>", content_type="image/svg+xml"
        )

        with self.assertRaisesMessage(ValidationError, "JPG, PNG, WebP, or PDF"):
            validate_certificate_file(file)

    def test_text_certificate_is_rejected(self):
        file = SimpleUploadedFile(
            "certificate.txt", b"plain text", content_type="text/plain"
        )

        with self.assertRaisesMessage(ValidationError, "JPG, PNG, WebP, or PDF"):
            validate_certificate_file(file)
