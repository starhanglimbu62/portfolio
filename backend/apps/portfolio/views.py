import re

from django.http import FileResponse
from django.utils.text import slugify
from rest_framework import generics
from rest_framework import status
from rest_framework.exceptions import NotFound
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.portfolio.models import (
    Certification,
    CVDocument,
    Education,
    Experience,
    Project,
    ProjectCategory,
    SkillCategory,
)
from apps.portfolio.serializers import (
    CertificationSerializer,
    CVDocumentSerializer,
    EducationSerializer,
    ExperienceSerializer,
    ProjectCategorySerializer,
    ProjectDetailSerializer,
    ProjectSummarySerializer,
    SkillCategorySerializer,
)


class PublicCacheMixin:
    authentication_classes = []
    permission_classes = [AllowAny]

    def dispatch(self, request, *args, **kwargs):
        response = super().dispatch(request, *args, **kwargs)
        response["Cache-Control"] = "no-cache"
        return response


class ProjectPagination(PageNumberPagination):
    page_size = 9
    page_size_query_param = "page_size"
    max_page_size = 24


class SkillCategoryListView(PublicCacheMixin, generics.ListAPIView):
    serializer_class = SkillCategorySerializer
    queryset = SkillCategory.objects.prefetch_related("skills")


class ProjectCategoryListView(PublicCacheMixin, generics.ListAPIView):
    serializer_class = ProjectCategorySerializer
    queryset = ProjectCategory.objects.all()


class ProjectListView(PublicCacheMixin, generics.ListAPIView):
    serializer_class = ProjectSummarySerializer
    pagination_class = ProjectPagination

    def get_queryset(self):
        queryset = Project.objects.select_related("category")
        category = self.request.query_params.get("category")
        featured = self.request.query_params.get("featured")
        if category:
            queryset = queryset.filter(category__slug=category)
        if featured == "true":
            queryset = queryset.filter(is_featured=True)
        elif featured == "false":
            queryset = queryset.filter(is_featured=False)
        return queryset


class ProjectDetailView(PublicCacheMixin, generics.RetrieveAPIView):
    serializer_class = ProjectDetailSerializer
    queryset = Project.objects.select_related("category").prefetch_related("images")
    lookup_field = "slug"

    def get_object(self):
        try:
            return super().get_object()
        except NotFound:
            raise NotFound("No Project matches the given query.")


class CertificationListView(PublicCacheMixin, generics.ListAPIView):
    serializer_class = CertificationSerializer
    queryset = Certification.objects.all()


class CVDocumentListView(PublicCacheMixin, generics.ListAPIView):
    serializer_class = CVDocumentSerializer
    queryset = CVDocument.objects.filter(is_active=True)


class CVDownloadView(PublicCacheMixin, APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request, slug):
        document = CVDocument.objects.filter(is_active=True, slug=slug).first()
        if document is None:
            return Response(
                {"detail": "CV is not available."},
                status=status.HTTP_404_NOT_FOUND,
            )

        title = slugify(document.title) or "cv"
        version = re.sub(r"[^A-Za-z0-9._-]+", "-", document.version).strip(".-_")
        filename = f"{title}-v{version}.pdf" if version else f"{title}.pdf"
        document.file.open("rb")
        return FileResponse(
            document.file,
            as_attachment=True,
            filename=filename,
            content_type="application/pdf",
        )


class EducationListView(PublicCacheMixin, generics.ListAPIView):
    serializer_class = EducationSerializer
    queryset = Education.objects.all()


class ExperienceListView(PublicCacheMixin, generics.ListAPIView):
    serializer_class = ExperienceSerializer
    queryset = Experience.objects.all()
