"""Django Admin configuration for core content."""

from django.contrib import admin, messages

from .models import ContactSubmission, Profile, SocialLink


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ("display_name", "headline", "availability_status", "updated_at")
    readonly_fields = ("created_at", "updated_at")
    fieldsets = (
        (
            "Identity",
            {
                "fields": (
                    "full_name",
                    "display_name",
                    "headline",
                    "hero_intro",
                    "portrait",
                )
            },
        ),
        (
            "About",
            {
                "fields": (
                    "about",
                    "philosophy",
                    "current_focus",
                    "career_interests",
                )
            },
        ),
        (
            "Contact and availability",
            {
                "fields": (
                    "email",
                    "location",
                    "availability_status",
                    "availability_note",
                )
            },
        ),
        ("Metadata", {"fields": ("created_at", "updated_at")}),
    )

    def has_add_permission(self, request):
        return super().has_add_permission(request) and not Profile.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(SocialLink)
class SocialLinkAdmin(admin.ModelAdmin):
    list_display = ("label", "platform", "url", "order", "is_active", "updated_at")
    list_editable = ("order", "is_active")
    list_filter = ("platform", "is_active")
    search_fields = ("label", "url")
    readonly_fields = ("created_at", "updated_at")


@admin.register(ContactSubmission)
class ContactSubmissionAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "subject", "is_read", "created_at")
    list_filter = ("is_read", "created_at")
    search_fields = ("name", "email", "subject")
    readonly_fields = (
        "name",
        "email",
        "subject",
        "message",
        "is_read",
        "created_at",
    )
    date_hierarchy = "created_at"
    actions = ("mark_read", "mark_unread")

    def has_add_permission(self, request):
        return False

    @admin.action(description="Mark selected submissions as read")
    def mark_read(self, request, queryset):
        updated = queryset.update(is_read=True)
        self.message_user(
            request,
            f"{updated} submission(s) marked as read.",
            messages.SUCCESS,
        )

    @admin.action(description="Mark selected submissions as unread")
    def mark_unread(self, request, queryset):
        updated = queryset.update(is_read=False)
        self.message_user(
            request,
            f"{updated} submission(s) marked as unread.",
            messages.SUCCESS,
        )
