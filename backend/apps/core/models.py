"""Core content models: profile, social links, and contact submissions."""

from django.core.validators import MaxLengthValidator, MinLengthValidator
from django.db import models

from apps.core.validators import validate_portrait_image


class Profile(models.Model):
    """Singleton profile row. The primary key is always 1."""

    class Availability(models.TextChoices):
        OPEN = "open", "Open to opportunities"
        LIMITED = "limited", "Limited availability"
        CLOSED = "closed", "Not available"

    full_name = models.CharField(max_length=120)
    display_name = models.CharField(max_length=80)
    headline = models.CharField(max_length=160)
    hero_intro = models.TextField(validators=[MaxLengthValidator(320)])
    about = models.TextField()
    philosophy = models.TextField(blank=True)
    current_focus = models.TextField(blank=True)
    career_interests = models.TextField(blank=True)
    location = models.CharField(max_length=120, blank=True)
    email = models.EmailField()
    availability_status = models.CharField(
        max_length=16,
        choices=Availability.choices,
        default=Availability.OPEN,
    )
    availability_note = models.CharField(max_length=160, blank=True)
    portrait = models.ImageField(
        upload_to="profile/",
        blank=True,
        validators=[validate_portrait_image],
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(id=1),
                name="profile_singleton",
            ),
        ]
        verbose_name = "profile"
        verbose_name_plural = "profile"

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.display_name


class SocialLink(models.Model):
    class Platform(models.TextChoices):
        GITHUB = "github", "GitHub"
        LINKEDIN = "linkedin", "LinkedIn"
        EMAIL = "email", "Email"
        X = "x", "X"
        INSTAGRAM = "instagram", "Instagram"
        WEBSITE = "website", "Website"
        OTHER = "other", "Other"

    platform = models.CharField(max_length=20, choices=Platform.choices)
    label = models.CharField(max_length=60)
    url = models.URLField(max_length=500)
    icon_key = models.CharField(max_length=40, blank=True)
    order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "id"]
        indexes = [
            models.Index(fields=["is_active", "order"]),
        ]

    def __str__(self) -> str:
        return self.label


class ContactSubmission(models.Model):
    name = models.CharField(
        max_length=120,
        validators=[MinLengthValidator(2), MaxLengthValidator(120)],
    )
    email = models.EmailField()
    subject = models.CharField(
        max_length=160,
        validators=[MinLengthValidator(3), MaxLengthValidator(160)],
    )
    message = models.TextField(
        validators=[MinLengthValidator(20), MaxLengthValidator(4000)]
    )
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["is_read", "-created_at"]),
        ]

    def __str__(self) -> str:
        return f"{self.name}: {self.subject}"
