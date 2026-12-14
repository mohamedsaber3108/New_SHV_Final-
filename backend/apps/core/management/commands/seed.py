"""
Management command: python manage.py seed
Creates a local superuser and a demo user for development.
Sample events and the sample application were removed: they were not real SHV data.
Content now comes from the admin (Site content) and from `seed_gateway`.
Safe to run multiple times (idempotent).
"""
import datetime

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction

User = get_user_model()


class Command(BaseCommand):
    help = "Seed the database with a superuser and demo data."

    def handle(self, *args, **options):
        with transaction.atomic():
            self._ensure_site()
            self._create_superuser()
            self._create_demo_user()
        self.stdout.write(self.style.SUCCESS("✅ Database seeded successfully."))

    def _ensure_site(self):
        """django.contrib.sites requires a Site with id=1. allauth crashes without it."""
        from django.contrib.sites.models import Site
        site, created = Site.objects.get_or_create(
            id=1,
            defaults={"domain": "localhost:8000", "name": "Start Hub Ventures"},
        )
        if not created:
            self.stdout.write(f"  ↳ Site already exists: {site.domain}")
        else:
            self.stdout.write(self.style.SUCCESS(f"  ✓ Site created: {site.domain}"))

    def _create_superuser(self):
        email = "admin@gmail.com"
        if User.objects.filter(email=email).exists():
            self.stdout.write(f"  ↳ Superuser already exists: {email}")
            return
        User.objects.create_superuser(
            email=email,
            password="Admin1234!",
            first_name="SHV",
            last_name="Admin",
        )
        self.stdout.write(self.style.SUCCESS(f"  ✓ Superuser created: {email} / Admin1234!"))

    def _create_demo_user(self):
        email = "founder@gmail.com"
        if User.objects.filter(email=email).exists():
            self.stdout.write(f"  ↳ Demo user already exists: {email}")
            return
        User.objects.create_user(
            email=email,
            password="Demo1234!",
            first_name="Ahmed",
            last_name="Hassan",
            role="founder",
            is_active=True,
        )
        self.stdout.write(self.style.SUCCESS(f"  ✓ Demo user created: {email} / Demo1234!"))
