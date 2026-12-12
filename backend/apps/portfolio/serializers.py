from pathlib import Path

from rest_framework import serializers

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


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ["name"]


class SkillCategorySerializer(serializers.ModelSerializer):
    skills = SkillSerializer(many=True, read_only=True)

    class Meta:
        model = SkillCategory
        fields = ["name", "slug", "skills"]


class ProjectCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectCategory
        fields = ["name", "slug"]


class ProjectImageSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = ProjectImage
        fields = ["image", "alt_text", "caption"]

    def get_image(self, obj):
        if not obj.image:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.image.url)


class ProjectSummarySerializer(serializers.ModelSerializer):
    category = ProjectCategorySerializer(read_only=True)
    cover_image = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            "slug",
            "title",
            "tagline",
            "category",
            "tech_stack",
            "year",
            "cover_image",
            "is_featured",
        ]

    def get_cover_image(self, obj):
        if not obj.cover_image:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.cover_image.url)


class ProjectDetailSerializer(serializers.ModelSerializer):
    category = ProjectCategorySerializer(read_only=True)
    cover_image = serializers.SerializerMethodField()
    images = ProjectImageSerializer(many=True, read_only=True)
    live_url = serializers.SerializerMethodField()
    repo_url = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            "slug",
            "title",
            "tagline",
            "summary",
            "problem",
            "contribution",
            "features",
            "architecture",
            "tech_stack",
            "repo_url",
            "live_url",
            "year",
            "cover_image",
            "images",
            "category",
            "updated_at",
        ]

    def get_cover_image(self, obj):
        if not obj.cover_image:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.cover_image.url)

    def get_live_url(self, obj):
        return obj.live_url or None

    def get_repo_url(self, obj):
        return obj.repo_url or None


class CertificationSerializer(serializers.ModelSerializer):
    credential_url = serializers.SerializerMethodField()
    file = serializers.SerializerMethodField()
    file_type = serializers.SerializerMethodField()

    class Meta:
        model = Certification
        fields = [
            "title",
            "issuer",
            "issue_date",
            "expiry_date",
            "credential_url",
            "file",
            "file_type",
            "is_featured",
        ]

    def get_credential_url(self, obj):
        return obj.credential_url or None

    def get_file(self, obj):
        if not obj.file:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.file.url)

    def get_file_type(self, obj):
        if not obj.file:
            return None
        suffix = Path(obj.file.name).suffix.lower()
        return "pdf" if suffix == ".pdf" else "image"


class CVDocumentSerializer(serializers.ModelSerializer):
    file = serializers.SerializerMethodField()
    download_url = serializers.SerializerMethodField()

    class Meta:
        model = CVDocument
        fields = [
            "slug",
            "title",
            "description",
            "target_role",
            "file",
            "download_url",
            "version",
            "updated_at",
        ]

    def get_file(self, obj):
        if not obj.file:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.file.url)

    def get_download_url(self, obj):
        request = self.context.get("request")
        return request.build_absolute_uri(f"/api/cvs/{obj.slug}/download/")


class EducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        fields = [
            "institution",
            "degree",
            "field_of_study",
            "location",
            "start_date",
            "end_date",
            "is_current",
            "description",
        ]


class ExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Experience
        fields = [
            "kind",
            "role",
            "organization",
            "location",
            "start_date",
            "end_date",
            "is_current",
            "description",
            "highlights",
        ]
