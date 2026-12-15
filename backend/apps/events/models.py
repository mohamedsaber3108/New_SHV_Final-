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
    # Same rule as every CMS type: nothing shows on the site until a person ticks it.
    is_published = models.BooleanField(
        default=False, db_index=True, help_text="Tick only after you have confirmed this event is real."
    )

    class Meta:
        db_table = "shv_events"
        ordering = ["date"]
        verbose_name = "Event"
        verbose_name_plural = "Events"

    def __str__(self):
        return f"{self.title} — {self.date}"
