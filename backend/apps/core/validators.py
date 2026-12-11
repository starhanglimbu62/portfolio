"""Upload validators shared by content models."""

from pathlib import Path

from django.core.exceptions import ValidationError
from PIL import Image, UnidentifiedImageError

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
IMAGE_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}
PDF_CONTENT_TYPES = {"application/pdf"}
MAX_IMAGE_DIMENSION = 6000
MB = 1024 * 1024


def _extension(file) -> str:
    return Path(getattr(file, "name", "") or "").suffix.lower()


def _content_type(file) -> str:
    return (getattr(file, "content_type", "") or "").lower()


def _check_size(file, maximum: int, label: str) -> None:
    size = getattr(file, "size", None)
    if size is not None and size > maximum:
        raise ValidationError(f"{label} must be {maximum // MB} MB or smaller.")


def _check_content_type(file, allowed: set[str], label: str) -> None:
    content_type = _content_type(file)
    if content_type and content_type not in allowed:
        raise ValidationError(f"{label} has an unsupported content type.")


def _validate_image(file, maximum: int, label: str) -> None:
    if _extension(file) not in IMAGE_EXTENSIONS:
        raise ValidationError(f"{label} must be a JPG, PNG, or WebP image.")

    _check_size(file, maximum, label)
    _check_content_type(file, IMAGE_CONTENT_TYPES, label)

    try:
        with Image.open(file) as image:
            width, height = image.size
            image_format = image.format
            image.verify()
    except (
        Image.DecompressionBombError,
        UnidentifiedImageError,
        OSError,
        SyntaxError,
        ValueError,
    ) as exc:
        raise ValidationError(f"{label} is not a valid image.") from exc
    finally:
        try:
            file.seek(0)
        except (AttributeError, OSError, ValueError):
            pass

    if image_format not in {"JPEG", "PNG", "WEBP"}:
        raise ValidationError(f"{label} must be a JPG, PNG, or WebP image.")

    if width > MAX_IMAGE_DIMENSION or height > MAX_IMAGE_DIMENSION:
        raise ValidationError(
            f"{label} must be at most {MAX_IMAGE_DIMENSION} pixels on each side."
        )


def _validate_pdf(file, maximum: int, label: str) -> None:
    if _extension(file) != ".pdf":
        raise ValidationError(f"{label} must be a PDF.")

    _check_size(file, maximum, label)
    _check_content_type(file, PDF_CONTENT_TYPES, label)

    try:
        file.seek(0)
        header = file.read(5)
    except (AttributeError, OSError, ValueError) as exc:
        raise ValidationError(f"{label} could not be read.") from exc
    finally:
        try:
            file.seek(0)
        except (AttributeError, OSError, ValueError):
            pass

    if header != b"%PDF-":
        raise ValidationError(f"{label} is not a valid PDF.")


def validate_portrait_image(file) -> None:
    _validate_image(file, 2 * MB, "Portrait")


def validate_project_image(file) -> None:
    _validate_image(file, 3 * MB, "Project image")


def validate_certificate_file(file) -> None:
    extension = _extension(file)
    if extension == ".pdf":
        _validate_pdf(file, 5 * MB, "Certificate file")
    elif extension in IMAGE_EXTENSIONS:
        _validate_image(file, 5 * MB, "Certificate file")
    else:
        raise ValidationError("Certificate file must be a JPG, PNG, WebP, or PDF.")


def validate_cv_pdf(file) -> None:
    _validate_pdf(file, 5 * MB, "CV file")
