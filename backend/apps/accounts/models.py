import uuid

from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models
from django.utils import timezone


class UserManager(BaseUserManager):
    """Custom manager for email-based authentication."""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")
        email = self.normalize_email(email)
        extra_fields.setdefault("is_active", True)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    """
    Custom User model using email as the primary identifier.
    Soft-deletable. Includes role, status, avatar, notification prefs.
    """

    # Remove username — use email as login field
    username = None

    uuid = models.UUIDField(
        default=uuid.uuid4,
        editable=False,
        unique=True,
        db_index=True,
    )
    email = models.EmailField(unique=True, db_index=True)

    # ── Profile ──────────────────────────────────────────────────────────────
    avatar = models.ImageField(
        upload_to="avatars/",
        null=True,
        blank=True,
    )
    linkedin_url = models.URLField(blank=True, default="")

    # ── Role ─────────────────────────────────────────────────────────────────
    ROLE_FOUNDER = "founder"
    ROLE_INVESTOR = "investor"
    ROLE_ECOSYSTEM_PARTNER = "ecosystem_partner"
    ROLE_OTHER = "other"
    ROLE_CHOICES = [
        (ROLE_FOUNDER, "Founder"),
        (ROLE_INVESTOR, "Investor"),
        (ROLE_ECOSYSTEM_PARTNER, "Ecosystem Partner"),
        (ROLE_OTHER, "Other"),
    ]
    role = models.CharField(
        max_length=30,
        choices=ROLE_CHOICES,
        blank=True,
        default="",
        db_index=True,
    )

    # ── Status ───────────────────────────────────────────────────────────────
    STATUS_ACTIVE = "active"
    STATUS_INACTIVE = "inactive"
    STATUS_SUSPENDED = "suspended"
    STATUS_CHOICES = [
        (STATUS_ACTIVE, "Active"),
        (STATUS_INACTIVE, "Inactive"),
        (STATUS_SUSPENDED, "Suspended"),
    ]
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_ACTIVE,
        db_index=True,
    )

    # ── Notification preferences ─────────────────────────────────────────────
    notif_email = models.BooleanField(default=True)
    notif_updates = models.BooleanField(default=True)
    notif_events = models.BooleanField(default=False)

    # ── Soft delete ──────────────────────────────────────────────────────────
    is_deleted = models.BooleanField(default=False, db_index=True)
    deleted_at = models.DateTimeField(null=True, blank=True)

    # ── Timestamps ───────────────────────────────────────────────────────────
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []  # No extra required fields for createsuperuser

    objects = UserManager()

    class Meta:
        db_table = "accounts_users"
        ordering = ["-created_at"]
        verbose_name = "User"
        verbose_name_plural = "Users"

    def __str__(self):
        return self.email

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip() or self.email

    def soft_delete(self):
        """Mark user as deleted without removing from DB."""
        self.is_deleted = True
        self.deleted_at = timezone.now()
        self.is_active = False
        self.save(update_fields=["is_deleted", "deleted_at", "is_active", "updated_at"])
