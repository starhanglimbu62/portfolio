"""Django Admin configuration for portfolio content."""

from django.contrib import admin
from django.utils.html import format_html

from .models import (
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


@admin.register(SkillCategory)
class SkillCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "order", "skill_count", "updated_at")
    list_editable = ("order",)
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}
    readonly_fields = ("created_at", "updated_at")

    @admin.display(description="Skills")
    def skill_count(self, obj):
        return obj.skills.count()


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "order", "updated_at")
    list_editable = ("order",)
    list_filter = ("category",)
    search_fields = ("name", "category__name")
    list_select_related = ("category",)
    readonly_fields = ("created_at", "updated_at")


@admin.register(ProjectCategory)
class ProjectCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "order", "project_count", "updated_at")
    list_editable = ("order",)
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}
    readonly_fields = ("created_at", "updated_at")

    @admin.display(description="Projects")
    def project_count(self, obj):
        return obj.projects.count()


class ProjectImageInline(admin.TabularInline):
    model = ProjectImage
    extra = 1
    fields = ("image", "thumbnail", "alt_text", "caption", "order")
    readonly_fields = ("thumbnail",)
    ordering = ("order", "id")

    @admin.display(description="Preview")
    def thumbnail(self, obj):
        if not obj.image:
            return "—"
        return format_html(
            '<img src="{}" alt="" style="height: 64px; width: auto;">',
            obj.image.url,
        )


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "category",
        "year",
        "is_featured",
        "order",
        "updated_at",
    )
    list_editable = ("is_featured", "order")
    list_filter = ("category", "is_featured", "year")
    search_fields = ("title", "tagline", "tech_stack")
    list_select_related = ("category",)
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("created_at", "updated_at")
    inlines = (ProjectImageInline,)


@admin.register(Certification)
class CertificationAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "issuer",
        "issue_date",
        "expiry_date",
        "is_featured",
        "order",
        "file_link",
    )
    list_editable = ("is_featured", "order")
    list_filter = ("issuer", "is_featured", "issue_date")
    search_fields = ("title", "issuer")
    readonly_fields = ("created_at", "updated_at")
    date_hierarchy = "issue_date"

    @admin.display(description="File")
    def file_link(self, obj):
        if not obj.file:
            return "—"
        return format_html(
            '<a href="{}" target="_blank" rel="noopener">{}</a>',
            obj.file.url,
            obj.file.name.rsplit("/", 1)[-1],
        )


@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):
    list_display = (
        "institution",
        "degree",
        "start_date",
        "end_date",
        "is_current",
        "order",
    )
    list_editable = ("order",)
    list_filter = ("is_current",)
    search_fields = ("institution", "degree")
    readonly_fields = ("created_at", "updated_at")
    date_hierarchy = "start_date"


@admin.register(Experience)
class ExperienceAdmin(admin.ModelAdmin):
    list_display = (
        "role",
        "organization",
        "kind",
        "start_date",
        "end_date",
        "is_current",
        "order",
    )
    list_editable = ("order",)
    list_filter = ("kind", "is_current")
    search_fields = ("role", "organization")
    readonly_fields = ("created_at", "updated_at")
    date_hierarchy = "start_date"


@admin.register(CVDocument)
class CVDocumentAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "target_role",
        "version",
        "is_active",
        "order",
        "updated_at",
        "file_link",
    )
    list_editable = ("is_active", "order")
    list_filter = ("is_active",)
    search_fields = ("title", "target_role", "version")
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("created_at", "updated_at")

    @admin.display(description="File")
    def file_link(self, obj):
        if not obj.file:
            return "—"
        return format_html(
            '<a href="{}" target="_blank" rel="noopener">{}</a>',
            obj.file.url,
            obj.file.name.rsplit("/", 1)[-1],
        )
