"""
Site content the owner edits in the admin. Nothing here is shown on the public site
until `is_published` is ticked, so no claim goes live without a person confirming it.
Every visible text has an English field and an optional Arabic field (`*_ar`).
"""
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

from apps.core.models import TimeStampedModel


class Publishable(TimeStampedModel):
    is_published = models.BooleanField(
        default=False, db_index=True, help_text="Tick only after you have confirmed this is true."
    )
    order = models.PositiveSmallIntegerField(default=0, help_text="Lower numbers show first.")

    class Meta:
        abstract = True
        ordering = ["order", "-created_at"]


class PortfolioCompany(Publishable):
    name = models.CharField(max_length=200)
    one_liner = models.CharField(max_length=300, blank=True, default="")
    one_liner_ar = models.CharField(max_length=300, blank=True, default="")
    sector = models.CharField(max_length=60, blank=True, default="", db_index=True)
    stage = models.CharField(max_length=40, blank=True, default="", db_index=True)
    country = models.CharField(max_length=100, blank=True, default="", db_index=True)
    region = models.CharField(max_length=40, blank=True, default="", db_index=True)
    website = models.URLField(blank=True, default="")
    logo = models.ImageField(upload_to="portfolio/", blank=True)
    cohort = models.ForeignKey(
        "gateway.Cohort", null=True, blank=True, on_delete=models.SET_NULL, related_name="portfolio"
    )
    featured = models.BooleanField(default=False)

    class Meta(Publishable.Meta):
        db_table = "shv_cms_portfolio_company"
        verbose_name_plural = "Portfolio companies"

    def __str__(self):
        return self.name


class TeamMember(Publishable):
    name = models.CharField(max_length=200)
    name_ar = models.CharField(max_length=200, blank=True, default="")
    role = models.CharField(max_length=200)
    role_ar = models.CharField(max_length=200, blank=True, default="")
    bio = models.TextField(blank=True, default="")
    bio_ar = models.TextField(blank=True, default="")
    photo = models.ImageField(upload_to="team/", blank=True)
    linkedin = models.URLField(blank=True, default="")

    class Meta(Publishable.Meta):
        db_table = "shv_cms_team_member"

    def __str__(self):
        return f"{self.name} — {self.role}"


class TimelineEntry(Publishable):
    year = models.CharField(max_length=10)
    title = models.CharField(max_length=200)
    title_ar = models.CharField(max_length=200, blank=True, default="")
    body = models.TextField(blank=True, default="")
    body_ar = models.TextField(blank=True, default="")

    class Meta(Publishable.Meta):
        db_table = "shv_cms_timeline_entry"
        ordering = ["year", "order"]
        verbose_name_plural = "Timeline entries"

    def __str__(self):
        return f"{self.year}: {self.title}"


class Article(Publishable):
    """Insights posts."""

    slug = models.SlugField(max_length=120, unique=True)
    title = models.CharField(max_length=300)
    title_ar = models.CharField(max_length=300, blank=True, default="")
    excerpt = models.TextField(blank=True, default="")
    excerpt_ar = models.TextField(blank=True, default="")
    body = models.TextField(blank=True, default="", help_text="Plain text. Blank lines start new paragraphs.")
    body_ar = models.TextField(blank=True, default="")
    category = models.CharField(max_length=60, blank=True, default="")
    author = models.CharField(max_length=200, blank=True, default="")
    cover = models.ImageField(upload_to="insights/", blank=True)
    published_at = models.DateTimeField(null=True, blank=True, db_index=True)
    featured = models.BooleanField(default=False)

    class Meta(Publishable.Meta):
        db_table = "shv_cms_article"
        ordering = ["-published_at", "-created_at"]

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if self.is_published and not self.published_at:
            self.published_at = timezone.now()
        super().save(*args, **kwargs)


class SiteSettings(TimeStampedModel):
    """One row. Contact details, social links, an optional announcement bar and page switches."""

    contact_email = models.EmailField(blank=True, default="")
    linkedin_url = models.URLField(blank=True, default="")
    x_url = models.URLField(blank=True, default="")
    instagram_url = models.URLField(blank=True, default="")
    announcement = models.CharField(max_length=200, blank=True, default="")
    announcement_ar = models.CharField(max_length=200, blank=True, default="")
    announcement_url = models.CharField(max_length=300, blank=True, default="")
    show_games = models.BooleanField(default=True, help_text="Show SHV Games in the menu and on Home.")
    show_insights = models.BooleanField(default=True, help_text="Show Insights in the menu.")
    show_events = models.BooleanField(default=True, help_text="Show Events in the menu.")
    show_invest = models.BooleanField(default=False, help_text="Show Invest in the menu.")
    applications_paused = models.BooleanField(
        default=False, help_text="Show a notice on the startup form and stop new applications."
    )

    class Meta:
        db_table = "shv_cms_site_settings"
        verbose_name = "Site settings"
        verbose_name_plural = "Site settings"

    def __str__(self):
        return "Site settings"

    def clean(self):
        if not self.pk and SiteSettings.objects.exists():
            raise ValidationError("Site settings already exist. Edit the existing row.")

    def save(self, *args, **kwargs):
        # Keep a single row: a new instance saved while one exists overwrites that row.
        if self._state.adding:
            existing = SiteSettings.objects.first()
            if existing is not None:
                self.pk, self.uuid, self.created_at = existing.pk, existing.uuid, existing.created_at
                self._state.adding = False
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj = cls.objects.first()
        return obj or cls.objects.create()
