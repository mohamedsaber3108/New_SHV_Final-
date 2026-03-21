"""
Management command: python manage.py seed
Creates superuser, a demo user, sample events, and a sample application.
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
            self._create_events()
            self._create_sample_application()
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

    def _create_events(self):
        from apps.events.models import Event

        events_data = [
            {
                "title": "SHV Portfolio Day",
                "date": datetime.date(2025, 4, 10),
                "location": "Virtual",
                "description": "Showcase day for all Cohort 1 companies.",
                "tags": ["Portfolio", "Networking"],
            },
            {
                "title": "RAISE Summit 2025",
                "date": datetime.date(2025, 5, 5),
                "location": "Dubai, UAE",
                "description": "Annual flagship summit connecting founders, investors, and partners.",
                "tags": ["Conference", "Ecosystem"],
            },
            {
                "title": "Cohort 2 Kick-Off",
                "date": datetime.date(2025, 6, 1),
                "location": "Virtual + Riyadh",
                "description": "Official launch of the Q2 2025 cohort program.",
                "tags": ["Program", "Cohort 2"],
            },
            {
                "title": "Ecosystem Partner Day",
                "date": datetime.date(2025, 6, 20),
                "location": "Virtual",
                "description": "Meet our ecosystem partners and explore collaboration opportunities.",
                "tags": ["Ecosystem", "Partners"],
            },
        ]

        created = 0
        for data in events_data:
            _, was_created = Event.objects.get_or_create(
                title=data["title"],
                defaults=data,
            )
            if was_created:
                created += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"  ✓ Events: {created} created, {len(events_data) - created} already existed."
            )
        )

    def _create_sample_application(self):
        from apps.applications.models import Application

        demo_user = User.objects.filter(email="founder@gmail.com").first()
        if not demo_user:
            return

        if Application.objects.filter(user=demo_user).exists():
            self.stdout.write("  ↳ Sample application already exists.")
            return

        Application.objects.create(
            user=demo_user,
            startup_name="NeuralCart",
            one_liner="AI-powered e-commerce personalisation for MENA retailers.",
            website_url="https://neuralcart.io",
            founded_year=2024,
            sector="AI",
            stage="Seed",
            hq_country="🇪🇬 Egypt",
            problem_statement="MENA e-commerce lacks personalisation tools built for the region.",
            solution="NeuralCart uses ML to personalise product discovery, increasing conversion by 35%.",
            target_market="SMB and mid-market e-commerce in Egypt, KSA and UAE",
            business_model="SaaS",
            revenue_model="Monthly subscription per GMV tier",
            founder1_name="Ahmed Hassan",
            founder1_role="CEO",
            founder1_linkedin="https://linkedin.com/in/ahmedhassan",
            team_size=6,
            team_background="Ex-Jumia, Careem, and Amazon engineers.",
            mrr_arr="$5K–$20K",
            num_users="12 enterprise clients",
            key_milestone="Launched MVP, closed first 3 paying clients in 60 days.",
            looking_for=["cloud", "network", "cash"],
            hear_about_us="LinkedIn",
            status=Application.STATUS_UNDER_REVIEW,
        )
        self.stdout.write(self.style.SUCCESS("  ✓ Sample application created for demo user."))
