"""Public read serializers for the gateway app. Only public fields are exposed."""
from rest_framework import serializers

from .models import Cohort, EcosystemEntry, ImplementationMilestone, Offering, Program, Stat


class ProgramSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="key", read_only=True)
    vendor = serializers.CharField(source="vendor.name", read_only=True)

    class Meta:
        model = Program
        fields = [
            "id",
            "name",
            "vendor",
            "pillars",
            "category",
            "public_benefit",
            "eligibility",
            "shv_role",
            "status",
        ]


class OfferingSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="slug", read_only=True)

    class Meta:
        model = Offering
        fields = ["id", "label", "type"]


class CohortSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="key", read_only=True)
    status = serializers.SerializerMethodField()
    applications_open = serializers.SerializerMethodField()
    dates_tba = serializers.BooleanField(read_only=True)

    class Meta:
        model = Cohort
        fields = [
            "id",
            "name",
            "theme",
            "pillar",
            "size_target",
            "weeks",
            "starts_on",
            "ends_on",
            "apply_open",
            "apply_close",
            "status",
            "applications_open",
            "dates_tba",
        ]

    def get_status(self, obj) -> str:
        return obj.public_status()

    def get_applications_open(self, obj) -> bool:
        return obj.applications_open()


class StatSerializer(serializers.ModelSerializer):
    class Meta:
        model = Stat
        fields = ["key", "label", "value", "prefix", "suffix"]


class EcosystemEntrySerializer(serializers.ModelSerializer):
    logo = serializers.SerializerMethodField()

    class Meta:
        model = EcosystemEntry
        fields = ["name", "type", "logo", "url"]

    def get_logo(self, obj) -> str:
        if not obj.logo:
            return ""
        request = self.context.get("request")
        return request.build_absolute_uri(obj.logo.url) if request else obj.logo.url


# ── Lead capture ───────────────────────────────────────────────────────────────
class _VendorPayload(serializers.Serializer):
    company = serializers.CharField(max_length=200)
    country = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    website = serializers.URLField(max_length=300)
    product_category = serializers.CharField(max_length=100)
    has_startup_program = serializers.BooleanField()
    startup_program_url = serializers.URLField(max_length=300, required=False, allow_blank=True, default="")
    mena_presence = serializers.BooleanField()
    interest = serializers.ChoiceField(choices=["operator", "channel", "distributor", "cohort_partner"])
    role = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    message = serializers.CharField(max_length=3000, required=False, allow_blank=True, default="")

    def validate(self, attrs):
        if attrs.get("has_startup_program") and not attrs.get("startup_program_url"):
            raise serializers.ValidationError(
                {"startup_program_url": "Add the link to your startup program."}
            )
        return attrs


class _PartnerPayload(serializers.Serializer):
    company = serializers.CharField(max_length=200)
    country = serializers.CharField(max_length=100)
    locally_registered = serializers.BooleanField()
    partner_type = serializers.ChoiceField(
        choices=["advisor", "implementation", "country", "ecosystem"]
    )
    team_size = serializers.IntegerField(min_value=1, max_value=100000)
    certifications = serializers.ListField(
        child=serializers.CharField(max_length=100), required=False, default=list, max_length=30
    )
    message = serializers.CharField(max_length=3000, required=False, allow_blank=True, default="")


class _GamesPayload(serializers.Serializer):
    company = serializers.CharField(max_length=200, help_text="Studio name")
    country = serializers.CharField(max_length=100)
    team_size = serializers.IntegerField(min_value=1, max_value=100000)
    engine = serializers.CharField(max_length=100)
    interest = serializers.ChoiceField(choices=["gateway", "studio_services", "cohort"])
    message = serializers.CharField(max_length=3000, required=False, allow_blank=True, default="")


class _WaitlistPayload(serializers.Serializer):
    company = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")
    country = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    cohort = serializers.CharField(max_length=40, required=False, allow_blank=True, default="")


PAYLOAD_SCHEMAS = {
    "vendor": _VendorPayload,
    "partner": _PartnerPayload,
    "games": _GamesPayload,
    "waitlist": _WaitlistPayload,
}


class LeadCreateSerializer(serializers.Serializer):
    """
    Flat input. Common fields are validated here; the type-specific fields are
    validated by the schema for `type` and stored in `Lead.payload`.
    `hp` is a honeypot: humans leave it empty.
    """

    type = serializers.ChoiceField(choices=list(PAYLOAD_SCHEMAS))
    name = serializers.CharField(max_length=200)
    email = serializers.EmailField()
    source_path = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")
    language = serializers.ChoiceField(choices=["en", "ar"], required=False, default="en")
    hp = serializers.CharField(required=False, allow_blank=True, default="", write_only=True)

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("This field is required.")
        return value

    def validate(self, attrs):
        schema = PAYLOAD_SCHEMAS[attrs["type"]](data=self.initial_data)
        if not schema.is_valid():
            raise serializers.ValidationError(schema.errors)
        extra = dict(schema.validated_data)
        attrs["company"] = extra.pop("company", "")
        attrs["country"] = extra.pop("country", "")
        attrs["payload"] = extra
        return attrs

    def create(self, validated_data):
        from .models import Lead

        validated_data.pop("hp", None)
        return Lead.objects.create(**validated_data)


class MilestoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImplementationMilestone
        fields = ["title", "status", "due_on", "done_on"]
