from django.conf import settings
from django.db import models

from apps.core.models import TimeStampedModel


class Application(TimeStampedModel):
    """
    Startup application submitted via /apply.
    One application per user recommended; anonymous submissions allowed.
    """

    # ── Ownership ─────────────────────────────────────────────────────────
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="applications",
        db_index=True,
    )

    # ── Company Basics ────────────────────────────────────────────────────
    startup_name = models.CharField(max_length=200)
    one_liner = models.CharField(max_length=300, blank=True, default="")
    website_url = models.URLField(blank=True, default="")
    founded_year = models.PositiveSmallIntegerField(null=True, blank=True)

    SECTOR_CHOICES = [
        ("AI", "AI"),
        ("FinTech", "FinTech"),
        ("SaaS", "SaaS"),
        ("HealthTech", "HealthTech"),
        ("EdTech", "EdTech"),
        ("Climate", "Climate"),
        ("Logistics", "Logistics"),
        ("AgriTech", "AgriTech"),
        ("DeepTech", "DeepTech"),
        ("Security", "Security"),
        ("Other", "Other"),
    ]
    sector = models.CharField(
        max_length=50,
        choices=SECTOR_CHOICES,
        blank=True,
        default="",
        db_index=True,
    )

    STAGE_CHOICES = [
        ("Pre-Seed", "Pre-Seed"),
        ("Seed", "Seed"),
        ("Pre-Series A", "Pre-Series A"),
        ("Series A", "Series A"),
    ]
    stage = models.CharField(
        max_length=50,
        choices=STAGE_CHOICES,
        blank=True,
        default="",
        db_index=True,
    )
    hq_country = models.CharField(max_length=100, blank=True, default="")

    # ── Problem & Solution ────────────────────────────────────────────────
    problem_statement = models.TextField(blank=True, default="")
    solution = models.TextField(blank=True, default="")
    target_market = models.CharField(max_length=300, blank=True, default="")

    BUSINESS_MODEL_CHOICES = [
        ("B2B", "B2B"),
        ("B2C", "B2C"),
        ("B2B2C", "B2B2C"),
        ("Marketplace", "Marketplace"),
        ("SaaS", "SaaS"),
    ]
    business_model = models.CharField(
        max_length=50,
        choices=BUSINESS_MODEL_CHOICES,
        blank=True,
        default="",
    )
    revenue_model = models.CharField(max_length=200, blank=True, default="")

    # ── Team ──────────────────────────────────────────────────────────────
    founder1_name = models.CharField(max_length=200, blank=True, default="")
    founder1_role = models.CharField(max_length=100, blank=True, default="")
    founder1_linkedin = models.URLField(blank=True, default="")
    founder2_name = models.CharField(max_length=200, blank=True, default="")
    founder2_role = models.CharField(max_length=100, blank=True, default="")
    founder2_linkedin = models.URLField(blank=True, default="")
    team_size = models.PositiveSmallIntegerField(default=1)
    team_background = models.TextField(blank=True, default="")
    key_advisor = models.CharField(max_length=300, blank=True, default="")

    # ── Traction & Ask ────────────────────────────────────────────────────
    MRR_CHOICES = [
        ("Pre-revenue", "Pre-revenue"),
        ("$0–$5K", "$0–$5K"),
        ("$5K–$20K", "$5K–$20K"),
        ("$20K–$50K", "$20K–$50K"),
        ("$50K–$100K", "$50K–$100K"),
        ("$100K+", "$100K+"),
    ]
    mrr_arr = models.CharField(
        max_length=50,
        choices=MRR_CHOICES,
        blank=True,
        default="",
    )
    num_users = models.CharField(max_length=200, blank=True, default="")
    key_milestone = models.CharField(max_length=300, blank=True, default="")
    # DEPRECATED: replaced by `offerings`. Kept for old rows; read-only in API and admin.
    looking_for = models.JSONField(default=list, blank=True)
    offerings = models.ManyToManyField(
        "gateway.Offering", blank=True, related_name="applications"
    )
    hear_about_us = models.CharField(max_length=200, blank=True, default="")

    # ── Gateway relaunch ──────────────────────────────────────────────────
    TRACK_CHOICES = [
        ("gateway", "Gateway"),
        ("paid", "Paid"),
        ("portfolio", "Portfolio"),
    ]
    track = models.CharField(max_length=20, choices=TRACK_CHOICES, blank=True, default="")
    cohort = models.ForeignKey(
        "gateway.Cohort",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="applications",
    )
    tools_in_use = models.JSONField(default=list, blank=True)
    ai_use_case = models.TextField(blank=True, default="")
    languages_needed = models.JSONField(default=list, blank=True)
    # Needed for the confirmation email when the applicant is not logged in.
    contact_email = models.EmailField(blank=True, default="")
    anything_else = models.TextField(blank=True, default="")

    # ── Status ────────────────────────────────────────────────────────────
    STATUS_SUBMITTED = "submitted"
    STATUS_UNDER_REVIEW = "under_review"
    STATUS_INTERVIEW = "interview"
    STATUS_ACCEPTED = "accepted"
    STATUS_DECLINED = "declined"
    STATUS_CHOICES = [
        (STATUS_SUBMITTED, "Submitted"),
        (STATUS_UNDER_REVIEW, "Under Review"),
        (STATUS_INTERVIEW, "Interview"),
        (STATUS_ACCEPTED, "Accepted"),
        (STATUS_DECLINED, "Declined"),
    ]
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_SUBMITTED,
        db_index=True,
    )
    admin_notes = models.TextField(blank=True, default="")

    class Meta:
        db_table = "shv_applications"
        ordering = ["-created_at"]
        verbose_name = "Application"
        verbose_name_plural = "Applications"

    def __str__(self):
        return f"{self.startup_name} ({self.status})"

    # ── Status history ────────────────────────────────────────────────────
    # Every status the application enters is logged in ApplicationStatusChange with its date, so the
    # founder's dashboard can show when each stage happened. Set `_changed_by` before save() to record
    # who made the change (admin form, admin action, API).

    @classmethod
    def from_db(cls, db, field_names, values):
        instance = super().from_db(db, field_names, values)
        instance._loaded_status = instance.status if "status" in field_names else None
        return instance

    def save(self, *args, **kwargs):
        is_new = self._state.adding
        previous = getattr(self, "_loaded_status", None)
        super().save(*args, **kwargs)
        if is_new or previous != self.status:
            ApplicationStatusChange.objects.create(
                application=self, status=self.status, changed_by=getattr(self, "_changed_by", None)
            )
            self._loaded_status = self.status

    def set_status(self, status, by=None):
        """Change the status and log it. Use this instead of queryset.update(), which skips the log."""
        if status == self.status:
            return False
        self.status = status
        self._changed_by = by
        self.save(update_fields=["status", "updated_at"])
        return True


class ApplicationStatusChange(models.Model):
    """One row per status an application entered. Append-only."""

    application = models.ForeignKey(Application, on_delete=models.CASCADE, related_name="status_changes")
    status = models.CharField(max_length=20, choices=Application.STATUS_CHOICES)
    changed_at = models.DateTimeField(auto_now_add=True, db_index=True)
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )

    class Meta:
        db_table = "shv_application_status_changes"
        ordering = ["changed_at", "id"]
        verbose_name = "Status change"
        verbose_name_plural = "Status history"

    def __str__(self):
        return f"{self.application_id}: {self.status} at {self.changed_at:%Y-%m-%d}"
