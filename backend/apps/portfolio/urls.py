from django.urls import path

from apps.portfolio.views import (
    CertificationListView,
    CVDownloadView,
    CVDocumentListView,
    EducationListView,
    ExperienceListView,
    ProjectCategoryListView,
    ProjectDetailView,
    ProjectListView,
    SkillCategoryListView,
)

app_name = "portfolio"

urlpatterns = [
    path(
        "skill-categories/",
        SkillCategoryListView.as_view(),
        name="skill-categories",
    ),
    path(
        "project-categories/",
        ProjectCategoryListView.as_view(),
        name="project-categories",
    ),
    path("projects/", ProjectListView.as_view(), name="projects"),
    path(
        "projects/<slug:slug>/",
        ProjectDetailView.as_view(),
        name="project-detail",
    ),
    path(
        "certifications/",
        CertificationListView.as_view(),
        name="certifications",
    ),
    path("cvs/", CVDocumentListView.as_view(), name="cvs"),
    path(
        "cvs/<slug:slug>/download/",
        CVDownloadView.as_view(),
        name="cv-download",
    ),
    path("education/", EducationListView.as_view(), name="education"),
    path("experience/", ExperienceListView.as_view(), name="experience"),
]
