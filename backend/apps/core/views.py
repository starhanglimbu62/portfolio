"""Health and other cross-cutting endpoints."""

from django.db import DatabaseError, connection
from django.core.cache import cache
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import Throttled
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.models import Profile, SocialLink
from apps.core.serializers import (
    ContactSerializer,
    ProfileSerializer,
    SocialLinkSerializer,
)


class ContactSubmissionThrottle:
    duration = 3600
    limit = 5

    def get_ident(self, request):
        remote_addr = request.META.get("REMOTE_ADDR", "")
        if remote_addr in settings.DJANGO_TRUSTED_PROXY_IPS:
            real_ip = request.META.get("HTTP_X_REAL_IP")
            if real_ip:
                return real_ip.strip()
        return remote_addr or "unknown"

    def allow_request(self, request, ident=None):
        ident = ident or self.get_ident(request)
        key = f"contact-throttle:{ident}"
        history = cache.get(key, [])
        now = timezone.now().timestamp()
        history = [timestamp for timestamp in history if timestamp > now - self.duration]
        if len(history) >= self.limit:
            wait = max(1, int(history[-1] + self.duration - now))
            raise Throttled(detail="Request was throttled.", wait=wait)
        history.insert(0, now)
        cache.set(key, history, self.duration)
        return True


class ContactView(GenericAPIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    serializer_class = ContactSerializer
    throttle_classes = []
    throttle_scope = "contact"

    def post(self, request):
        if str(request.data.get("website", "") or "").strip():
            return Response(
                {"detail": "Unable to submit this form."},
                status=400,
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        throttle = ContactSubmissionThrottle()
        ident = throttle.get_ident(request)
        with transaction.atomic():
            with connection.cursor() as cursor:
                cursor.execute(
                    "SELECT pg_advisory_xact_lock(hashtext(%s))",
                    [f"contact:{ident}"],
                )
            throttle.allow_request(request, ident)
            serializer.save()
        response = Response(
            {"detail": "Message received."},
            status=201,
        )
        response["Cache-Control"] = "no-store"
        return response


class HealthView(APIView):
    """Liveness check that also proves the database is reachable."""

    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
        except DatabaseError:
            response = Response({"status": "unavailable"}, status=503)
        else:
            response = Response({"status": "ok"})

        response["Cache-Control"] = "no-store"
        return response


class ProfileView(GenericAPIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    serializer_class = ProfileSerializer

    def get(self, request):
        profile = Profile.objects.filter(pk=1).first()
        if profile is None:
            response = Response(
                {"detail": "Profile is not configured."},
                status=404,
            )
        else:
            response = Response(
                self.get_serializer(profile, context={"request": request}).data
            )
        response["Cache-Control"] = "no-cache"
        return response


class SocialLinkListView(GenericAPIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    serializer_class = SocialLinkSerializer

    def get(self, request):
        queryset = SocialLink.objects.filter(is_active=True)
        response = Response(
            self.get_serializer(
                queryset, many=True, context={"request": request}
            ).data
        )
        response["Cache-Control"] = "no-cache"
        return response
