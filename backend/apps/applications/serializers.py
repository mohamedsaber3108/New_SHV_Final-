"""Serializers for the applications app."""
from rest_framework import serializers

from apps.gateway.models import Cohort, Offering

from .models import Application

LANGUAGES = ["en", "ar", "fr"]


class ApplicationSerializer(serializers.ModelSerializer):
    """Full application serializer — used for create and read."""

    offerings = serializers.SlugRelatedField(
        many=True, slug_field="slug", queryset=Offering.objects.all(), required=False
    )
    cohort = serializers.SlugRelatedField(
        slug_field="key", queryset=Cohort.objects.all(), required=False, allow_null=True
    )
    tools_in_use = serializers.ListField(
        child=serializers.CharField(max_length=100), required=False, max_length=50
    )
    languages_needed = serializers.ListField(
        child=serializers.ChoiceField(choices=LANGUAGES), required=False, max_length=5
    )
    language = serializers.ChoiceField(choices=["en", "ar"], required=False, write_only=True, default="en")
    # Dated history for the dashboard timeline. Who changed it is staff-only and not exposed here.
    status_history = serializers.SerializerMethodField()
    hp = serializers.CharField(required=False, allow_blank=True, write_only=True, default="")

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
            "offerings",
            "track",
            "cohort",
            "tools_in_use",
            "ai_use_case",
            "languages_needed",
            "contact_email",
            "language",
            "hp",
            "hear_about_us",
            "anything_else",
            "status",
            "status_history",
            "admin_notes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "uuid", "status", "status_history", "admin_notes", "created_at", "updated_at",
            "looking_for",  # deprecated, replaced by `offerings`
        ]

    def get_status_history(self, obj):
        return [{"status": c.status, "changed_at": c.changed_at} for c in obj.status_changes.all()]

    def validate_startup_name(self, value):
        if not value.strip():
            raise serializers.ValidationError("Startup name is required.")
        return value.strip()

    def validate(self, attrs):
        # Offerings are required only once the admin has defined at least one.
        if Offering.objects.exists() and not attrs.get("offerings"):
            raise serializers.ValidationError({"offerings": "Select at least one option."})
        # Anonymous applicants need an email so we can confirm receipt.
        request = self.context.get("request")
        if request is not None and not request.user.is_authenticated and not attrs.get("contact_email"):
            raise serializers.ValidationError({"contact_email": "Email is required."})
        return attrs

    def create(self, validated_data):
        validated_data.pop("language", None)
        validated_data.pop("hp", None)
        return super().create(validated_data)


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
