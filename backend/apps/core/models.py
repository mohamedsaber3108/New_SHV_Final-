import uuid

from django.db import models


class TimeStampedModel(models.Model):
    """
    Abstract base model that provides uuid, created_at, and updated_at fields.
    All project models inherit from this.
    """

    uuid = models.UUIDField(
        default=uuid.uuid4,
        editable=False,
        unique=True,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
