"""Model-level helpers for the portfolio app."""

from django.core.exceptions import ValidationError
from django.utils.text import slugify


def unique_slug(instance, source: str, max_length: int = 200) -> str:
    """Build a unique slug, adding a numeric suffix when necessary."""
    base = slugify(source)[:max_length].strip("-") or "item"
    candidate = base
    counter = 1

    while True:
        queryset = type(instance).objects.filter(slug=candidate)
        if instance.pk:
            queryset = queryset.exclude(pk=instance.pk)
        if not queryset.exists():
            return candidate

        counter += 1
        suffix = f"-{counter}"
        stem = base[: max_length - len(suffix)].rstrip("-") or "item"
        candidate = f"{stem}{suffix}"


def clean_string_list(
    value,
    field_name: str,
    label: str,
    max_items: int,
) -> list[str]:
    """Validate and trim a JSON list of unique, non-empty strings."""
    if not isinstance(value, list):
        raise ValidationError({field_name: f"{label} must be a JSON list."})

    cleaned: list[str] = []
    seen: set[str] = set()

    for item in value:
        if not isinstance(item, str) or not item.strip():
            raise ValidationError(
                {field_name: f"{label} must contain only non-empty strings."}
            )
        item = item.strip()
        if item in seen:
            raise ValidationError(
                {field_name: f"{label} must not contain duplicates."}
            )
        seen.add(item)
        cleaned.append(item)

    if len(cleaned) > max_items:
        raise ValidationError(
            {field_name: f"{label} must contain at most {max_items} items."}
        )

    return cleaned
