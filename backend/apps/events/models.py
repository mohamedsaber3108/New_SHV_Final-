from django.db import models

from apps.core.models import TimeStampedModel


class Event(TimeStampedModel):
    """
    SHV Events — visible in the public /events page and in the user dashboard.
    """

    title = models.CharField(max_length=300)
    title_ar = models.CharField(max_length=300, blank=True, default="")
    date = models.DateField(db_index=True)
    location = models.CharField(max_length=200, blank=True, default="")
    description = models.TextField(blank=True, default="")
    description_ar = models.TextField(blank=True, default="")
    registration_url = models.URLField(blank=True, default="")
    # JSON array of tag strings, e.g. ["Portfolio", "Networking"]
    tags = models.JSONField(default=list, blank=True)
    is_published = models.BooleanField(default=True, db_index=True)

    class Meta:
        db_table = "shv_events"
        ordering = ["date"]
        verbose_name = "Event"
        verbose_name_plural = "Events"

    def __str__(self):
        return f"{self.title} — {self.date}"
