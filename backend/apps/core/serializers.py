from rest_framework import serializers

from apps.core.models import ContactSubmission, Profile, SocialLink


class ProfileSerializer(serializers.ModelSerializer):
    availability = serializers.SerializerMethodField()
    portrait = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = [
            "full_name",
            "display_name",
            "headline",
            "hero_intro",
            "about",
            "philosophy",
            "current_focus",
            "career_interests",
            "location",
            "email",
            "availability",
            "portrait",
            "updated_at",
        ]

    def get_availability(self, obj):
        return {
            "status": obj.availability_status,
            "note": obj.availability_note,
        }

    def get_portrait(self, obj):
        if not obj.portrait:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.portrait.url)


class SocialLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialLink
        fields = ["platform", "label", "url", "icon_key"]


class ContactSerializer(serializers.ModelSerializer):
    website = serializers.CharField(
        required=True,
        allow_blank=True,
        write_only=True,
    )

    class Meta:
        model = ContactSubmission
        fields = ["name", "email", "subject", "message", "website"]
        extra_kwargs = {
            "name": {
                "min_length": 2,
                "max_length": 120,
                "trim_whitespace": True,
            },
            "email": {"max_length": 254},
            "subject": {
                "min_length": 3,
                "max_length": 160,
                "trim_whitespace": True,
            },
            "message": {
                "min_length": 20,
                "max_length": 4000,
                "trim_whitespace": True,
            },
        }

    def validate(self, attrs):
        website = attrs.pop("website")
        if website.strip():
            raise serializers.ValidationError(
                {"detail": "Unable to submit this form."}
            )
        return attrs
