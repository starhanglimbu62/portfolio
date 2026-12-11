"""Health and other cross-cutting endpoints."""

from django.db import DatabaseError, connection
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView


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
