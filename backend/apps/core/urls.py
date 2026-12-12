from django.urls import path

from .views import (
    ContactView,
    HealthView,
    ProfileView,
    SocialLinkListView,
)

app_name = "core"

urlpatterns = [
    path("health/", HealthView.as_view(), name="health"),
    path("profile/", ProfileView.as_view(), name="profile"),
    path("social-links/", SocialLinkListView.as_view(), name="social-links"),
    path("contact/", ContactView.as_view(), name="contact"),
]
