"""Portfolio content models."""

from django.core.exceptions import ValidationError
from django.core.validators import MaxLengthValidator
from django.db import models
from django.utils import timezone

from apps.core.validators import (
    validate_certificate_file,
    validate_cv_pdf,
    validate_project_image,
)

from .utils import clean_string_list, unique_slug


class SkillCategory(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "name"]
        verbose_name_plural = "skill categories"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(self, self.name)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.name


class Skill(models.Model):
    category = models.ForeignKey(
        SkillCategory,
        on_delete=models.PROTECT,
        related_name="skills",
    )
    name = models.CharField(max_length=80)
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "name"]
        constraints = [
            models.UniqueConstraint(
                fields=["category", "name"],
                name="unique_skill_per_category",
            ),
        ]
        indexes = [
            models.Index(fields=["category", "order"]),
        ]

    def __str__(self) -> str:
        return f"{self.name} ({self.category.name})"


class ProjectCategory(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "name"]
        verbose_name_plural = "project categories"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(self, self.name)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.name


class Project(models.Model):
    category = models.ForeignKey(
        ProjectCategory,
        on_delete=models.PROTECT,
        related_name="projects",
    )
    title = models.CharField(max_length=120)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    tagline = models.CharField(max_length=160)
    summary = models.TextField(validators=[MaxLengthValidator(400)])
    problem = models.TextField()
    contribution = models.TextField()
    features = models.JSONField(default=list)
    architecture = models.TextField()
    tech_stack = models.JSONField(default=list)
    repo_url = models.URLField(max_length=500, blank=True)
    live_url = models.URLField(max_length=500, blank=True)
    year = models.PositiveSmallIntegerField()
    cover_image = models.ImageField(
        upload_to="projects/covers/",
        validators=[validate_project_image],
    )
    is_featured = models.BooleanField(default=False)
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "-year", "title"]
        indexes = [
            models.Index(fields=["is_featured", "order"]),
            models.Index(fields=["category", "order"]),
        ]

    def clean(self):
        super().clean()
        self.features = clean_string_list(
            self.features, "features", "Features", 12
        )
        self.tech_stack = clean_string_list(
            self.tech_stack, "tech_stack", "Tech stack", 20
        )

        latest_year = timezone.localdate().year + 1
        if self.year is not None and not 2000 <= self.year <= latest_year:
            raise ValidationError(
                {"year": f"Year must be between 2000 and {latest_year}."}
            )

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(self, self.title)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.title


class ProjectImage(models.Model):
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="images",
    )
    image = models.ImageField(
        upload_to="projects/gallery/",
        validators=[validate_project_image],
    )
    alt_text = models.CharField(max_length=160)
    caption = models.CharField(max_length=200, blank=True)
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "id"]
        indexes = [
            models.Index(fields=["project", "order"]),
        ]

    def __str__(self) -> str:
        return self.alt_text or f"Image for {self.project.title}"


class Certification(models.Model):
    title = models.CharField(max_length=160)
    issuer = models.CharField(max_length=120)
    issue_date = models.DateField()
    expiry_date = models.DateField(null=True, blank=True)
    credential_url = models.URLField(max_length=500, blank=True)
    file = models.FileField(
        upload_to="certifications/",
        blank=True,
        validators=[validate_certificate_file],
    )
    is_featured = models.BooleanField(default=False)
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "-issue_date"]
        indexes = [
            models.Index(fields=["order", "-issue_date"]),
        ]

    def clean(self):
        super().clean()
        if (
            self.issue_date
            and self.expiry_date
            and self.expiry_date < self.issue_date
        ):
            raise ValidationError(
                {"expiry_date": "Expiry date cannot be earlier than the issue date."}
            )

    def __str__(self) -> str:
        return self.title


class Education(models.Model):
    institution = models.CharField(max_length=160)
    degree = models.CharField(max_length=160)
    field_of_study = models.CharField(max_length=160, blank=True)
    location = models.CharField(max_length=120, blank=True)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    is_current = models.BooleanField(default=False)
    description = models.TextField(blank=True)
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "-start_date"]
        indexes = [
            models.Index(fields=["order", "-start_date"]),
        ]

    def clean(self):
        super().clean()
        if self.start_date and self.end_date and self.end_date < self.start_date:
            raise ValidationError(
                {"end_date": "End date cannot be earlier than the start date."}
            )
        if self.is_current and self.end_date:
            raise ValidationError(
                {"end_date": "A current entry cannot have an end date."}
            )

    def __str__(self) -> str:
        return f"{self.degree}, {self.institution}"


class Experience(models.Model):
    class Kind(models.TextChoices):
        WORK = "work", "Work"
        INTERNSHIP = "internship", "Internship"
        TRAINING = "training", "Training"
        ACTIVITY = "activity", "Activity"

    kind = models.CharField(max_length=16, choices=Kind.choices)
    role = models.CharField(max_length=160)
    organization = models.CharField(max_length=160)
    location = models.CharField(max_length=120, blank=True)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    is_current = models.BooleanField(default=False)
    description = models.TextField()
    highlights = models.JSONField(default=list)
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "-start_date"]
        indexes = [
            models.Index(fields=["order", "-start_date"]),
        ]

    def clean(self):
        super().clean()
        self.highlights = clean_string_list(
            self.highlights, "highlights", "Highlights", 8
        )

        if self.start_date and self.end_date and self.end_date < self.start_date:
            raise ValidationError(
                {"end_date": "End date cannot be earlier than the start date."}
            )
        if self.is_current and self.end_date:
            raise ValidationError(
                {"end_date": "A current entry cannot have an end date."}
            )

    def __str__(self) -> str:
        return f"{self.role}, {self.organization}"


class CVDocument(models.Model):
    title = models.CharField(max_length=120)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    description = models.TextField()
    target_role = models.CharField(max_length=120)
    file = models.FileField(
        upload_to="cvs/",
        validators=[validate_cv_pdf],
    )
    version = models.CharField(max_length=20)
    is_active = models.BooleanField(default=True)
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "title"]
        indexes = [
            models.Index(fields=["is_active", "order"]),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(self, self.title)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.title
