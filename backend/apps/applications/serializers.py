"""Serializers for the applications app."""
from rest_framework import serializers

from .models import Application


class ApplicationSerializer(serializers.ModelSerializer):
    """Full application serializer — used for create and read."""

    class Meta:
        model = Application
        fields = [
            "uuid",
            "startup_name",
            "one_liner",
            "website_url",
            "founded_year",
            "sector",
            "stage",
            "hq_country",
            "problem_statement",
            "solution",
            "target_market",
            "business_model",
            "revenue_model",
            "founder1_name",
            "founder1_role",
            "founder1_linkedin",
            "founder2_name",
            "founder2_role",
            "founder2_linkedin",
            "team_size",
            "team_background",
            "key_advisor",
            "mrr_arr",
            "num_users",
            "key_milestone",
            "looking_for",
            "hear_about_us",
            "anything_else",
            "status",
            "admin_notes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["uuid", "status", "admin_notes", "created_at", "updated_at"]

    def validate_startup_name(self, value):
        if not value.strip():
            raise serializers.ValidationError("Startup name is required.")
        return value.strip()

    def validate_looking_for(self, value):
        valid = ["cloud", "consulting", "saas", "program", "network", "cash"]
        if not isinstance(value, list):
            raise serializers.ValidationError("Must be a list.")
        for item in value:
            if item not in valid:
                raise serializers.ValidationError(f"'{item}' is not a valid option.")
        return value

    def validate(self, attrs):
        # Require at least one "looking for" option
        looking_for = attrs.get("looking_for", [])
        if not looking_for:
            raise serializers.ValidationError({"looking_for": "Select at least one option."})
        return attrs


class ApplicationStatusUpdateSerializer(serializers.ModelSerializer):
    """Admin-only — update status and notes."""

    class Meta:
        model = Application
        fields = ["status", "admin_notes"]

    def validate_status(self, value):
        valid = [c[0] for c in Application.STATUS_CHOICES]
        if value not in valid:
            raise serializers.ValidationError(f"Status must be one of: {', '.join(valid)}")
        return value
