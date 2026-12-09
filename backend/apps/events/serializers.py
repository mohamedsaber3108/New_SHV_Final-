"""Serializers for the events app."""
from rest_framework import serializers

from .models import Event


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = [
            "uuid",
            "title",
            "title_ar",
            "date",
            "location",
            "description",
            "description_ar",
            "registration_url",
            "tags",
            "is_published",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["uuid", "created_at", "updated_at"]
