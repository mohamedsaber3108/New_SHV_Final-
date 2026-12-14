"""Gateway domain models (see content/02_backend_models.md and design.md)."""
from datetime import date

from django.db import models

from apps.core.models import TimeStampedModel


class Status(models.TextChoices):
    """Shared lifecycle for vendors, programs and partners. Public site shows ACTIVE only."""

    TARGET = "target", "Target"
    APPLIED = "applied", "Applied"
    ACTIVE = "active", "Active"
    PAUSED = "paused", "Paused"


class Vendor(TimeStampedModel):
    class Relationship(models.TextChoices):
        PROGRAM_PARTNER = "program_partner", "Program partner"
        OPERATOR = "operator", "Program operator"
        CHANNEL = "channel", "Channel (TSD / master agent)"
        DISTRIBUTOR = "distributor", "Regional distributor"
        COHORT_PARTNER = "cohort_partner", "Cohort partner"

    class Exclusivity(models.TextChoices):
        NONE = "none", "None"
        SEGMENT = "segment", "Segment"
        TERRITORY = "territory", "Territory"

    name = models.CharField(max_length=200, unique=True)
    website = models.URLField(blank=True, default="")
    category = models.CharField(max_length=100, blank=True, default="")
    relationship = models.CharField(
        max_length=30, choices=Relationship.choices, default=Relationship.PROGRAM_PARTNER
    )
    exclusivity = models.CharField(
        max_length=20, choices=Exclusivity.choices, default=Exclusivity.NONE
    )
    territories = models.JSONField(default=list, blank=True)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.TARGET, db_index=True
    )
    review_date = models.DateField(null=True, blank=True)

    class Meta:
        db_table = "shv_gateway_vendor"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Program(TimeStampedModel):
    class Pillar(models.TextChoices):
        TECH = "tech", "SHV Tech"
        GAMES = "games", "SHV Games"

    key = models.SlugField(max_length=80, unique=True, help_text="Stable id used by seed data.")
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, related_name="programs")
    name = models.CharField(max_length=200)
    # List of pillar values, e.g. ["tech", "games"].
    pillars = models.JSONField(default=list, blank=True)
    category = models.CharField(max_length=50, blank=True, default="", db_index=True)
    public_benefit = models.TextField(blank=True, default="")
    eligibility = models.TextField(blank=True, default="")
    shv_role = models.CharField(max_length=200, blank=True, default="")
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.TARGET, db_index=True
    )

    class Meta:
        db_table = "shv_gateway_program"
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.status})"


class Offering(TimeStampedModel):
    class Type(models.TextChoices):
        PROGRAM = "program", "Program"
        SERVICE = "service", "Service"
        NETWORK = "network", "Network"

    slug = models.SlugField(max_length=80, unique=True)
    label = models.CharField(max_length=200)
    type = models.CharField(max_length=20, choices=Type.choices, default=Type.PROGRAM)
    program = models.ForeignKey(
        Program, null=True, blank=True, on_delete=models.SET_NULL, related_name="offerings"
    )

    class Meta:
        db_table = "shv_gateway_offering"
        ordering = ["type", "label"]

    def __str__(self):
        return self.label


class Partner(TimeStampedModel):
    class Type(models.TextChoices):
        ADVISOR = "advisor", "Technology advisor"
        IMPLEMENTATION = "implementation", "Implementation partner"
        COUNTRY = "country", "Country partner"
        ECOSYSTEM = "ecosystem", "Ecosystem partner"

    name = models.CharField(max_length=200)
    country = models.CharField(max_length=100, blank=True, default="")
    type = models.CharField(max_length=20, choices=Type.choices)
    locally_registered = models.BooleanField(default=False)
    tier = models.CharField(max_length=50, blank=True, default="")
    certifications = models.JSONField(default=list, blank=True)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.TARGET, db_index=True
    )

    class Meta:
        db_table = "shv_gateway_partner"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Cohort(TimeStampedModel):
    """
    Stored status is editorial (idea | draft | scheduled).
    The public status (open | upcoming | past) is computed from dates, see `public_status`.
    """

    class Status(models.TextChoices):
        IDEA = "idea", "Idea (hidden)"
        DRAFT = "draft", "Draft (shown as upcoming, dates TBA)"
        SCHEDULED = "scheduled", "Scheduled (dates set)"

    key = models.SlugField(max_length=40, unique=True, help_text="Stable id used by seed data.")
    name = models.CharField(max_length=200)
    theme = models.CharField(max_length=200, blank=True, default="")
    pillar = models.CharField(
        max_length=10, choices=Program.Pillar.choices, default=Program.Pillar.TECH, db_index=True
    )
    size_target = models.PositiveSmallIntegerField(null=True, blank=True)
    weeks = models.PositiveSmallIntegerField(null=True, blank=True)
    starts_on = models.DateField(null=True, blank=True)
    ends_on = models.DateField(null=True, blank=True)
    apply_open = models.DateField(null=True, blank=True)
    apply_close = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.DRAFT, db_index=True
    )

    class Meta:
        db_table = "shv_gateway_cohort"
        ordering = ["starts_on", "name"]

    def __str__(self):
        return f"{self.name} — {self.theme}" if self.theme else self.name

    @property
    def dates_tba(self):
        return self.status == self.Status.DRAFT or not (self.apply_open or self.starts_on)

    def applications_open(self, today=None):
        today = today or date.today()
        if self.status != self.Status.SCHEDULED or not self.apply_open:
            return False
        return self.apply_open <= today and (self.apply_close is None or today <= self.apply_close)

    def public_status(self, today=None):
        """Return 'open' | 'upcoming' | 'past', or None when the cohort must stay hidden."""
        today = today or date.today()
        if self.status == self.Status.IDEA:
            return None
        if self.status == self.Status.DRAFT:
            return "upcoming"
        if self.ends_on and self.ends_on < today:
            return "past"
        if self.applications_open(today):
            return "open"
        return "upcoming"


class Enrollment(TimeStampedModel):
    """A startup application enrolled in a vendor program."""

    application = models.ForeignKey(
        "applications.Application", on_delete=models.CASCADE, related_name="enrollments"
    )
    program = models.ForeignKey(Program, on_delete=models.CASCADE, related_name="enrollments")
    activated_on = models.DateField(null=True, blank=True)
    converted_on = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True, default="")

    class Meta:
        db_table = "shv_gateway_enrollment"
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["application", "program"], name="uniq_enrollment_application_program"
            )
        ]

    def __str__(self):
        return f"{self.application_id} → {self.program_id}"


class DealRegistration(TimeStampedModel):
    class Status(models.TextChoices):
        REGISTERED = "registered", "Registered"
        ACCEPTED = "accepted", "Accepted"
        WON = "won", "Won"
        LOST = "lost", "Lost"

    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, related_name="deals")
    partner = models.ForeignKey(
        Partner, null=True, blank=True, on_delete=models.SET_NULL, related_name="deals"
    )
    company_name = models.CharField(max_length=200)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.REGISTERED, db_index=True
    )
    expires_on = models.DateField(null=True, blank=True)

    class Meta:
        db_table = "shv_gateway_deal_registration"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.company_name} ({self.status})"


class Lead(TimeStampedModel):
    class Type(models.TextChoices):
        VENDOR = "vendor", "Vendor"
        PARTNER = "partner", "Partner"
        GAMES = "games", "Games interest"
        WAITLIST = "waitlist", "Cohort waitlist"

    class Status(models.TextChoices):
        NEW = "new", "New"
        CONTACTED = "contacted", "Contacted"
        QUALIFIED = "qualified", "Qualified"
        CLOSED = "closed", "Closed"

    type = models.CharField(max_length=20, choices=Type.choices, db_index=True)
    name = models.CharField(max_length=200)
    email = models.EmailField()
    company = models.CharField(max_length=200, blank=True, default="")
    country = models.CharField(max_length=100, blank=True, default="", db_index=True)
    payload = models.JSONField(default=dict, blank=True)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.NEW, db_index=True
    )
    source_path = models.CharField(max_length=200, blank=True, default="")
    language = models.CharField(max_length=5, blank=True, default="en")

    class Meta:
        db_table = "shv_gateway_lead"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.type}: {self.name} <{self.email}>"


class Stat(TimeStampedModel):
    key = models.SlugField(max_length=60, unique=True)
    label = models.CharField(max_length=100)
    value = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    verified = models.BooleanField(default=False)
    prefix = models.CharField(max_length=10, blank=True, default="")
    suffix = models.CharField(max_length=10, blank=True, default="")

    class Meta:
        db_table = "shv_gateway_stat"
        ordering = ["key"]

    def __str__(self):
        return self.key

    @property
    def is_public(self):
        return bool(self.verified and self.value)


class EcosystemEntry(TimeStampedModel):
    """Ecosystem names/logos. Shown publicly only when status == active."""

    class Status(models.TextChoices):
        UNCONFIRMED = "unconfirmed", "Unconfirmed (hidden)"
        ACTIVE = "active", "Active"
        PAUSED = "paused", "Paused (hidden)"

    name = models.CharField(max_length=200, unique=True)
    type = models.CharField(max_length=50, blank=True, default="")
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.UNCONFIRMED, db_index=True
    )
    logo = models.ImageField(upload_to="ecosystem/", blank=True)
    url = models.URLField(blank=True, default="")

    class Meta:
        db_table = "shv_gateway_ecosystem_entry"
        ordering = ["name"]
        verbose_name_plural = "Ecosystem entries"

    def __str__(self):
        return f"{self.name} ({self.status})"


class ImplementationMilestone(TimeStampedModel):
    """A step in a startup's implementation plan, shown on the startup dashboard."""

    class Status(models.TextChoices):
        TODO = "todo", "To do"
        IN_PROGRESS = "in_progress", "In progress"
        DONE = "done", "Done"

    application = models.ForeignKey(
        "applications.Application", on_delete=models.CASCADE, related_name="milestones"
    )
    title = models.CharField(max_length=200)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.TODO, db_index=True)
    due_on = models.DateField(null=True, blank=True)
    done_on = models.DateField(null=True, blank=True)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        db_table = "shv_gateway_milestone"
        ordering = ["order", "due_on", "created_at"]

    def __str__(self):
        return f"{self.title} ({self.status})"
