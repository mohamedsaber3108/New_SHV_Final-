"""Initial migration — Application model."""
import uuid

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Application",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("uuid", models.UUIDField(db_index=True, default=uuid.uuid4, editable=False, unique=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("user", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="applications", to=settings.AUTH_USER_MODEL)),
                ("startup_name", models.CharField(max_length=200)),
                ("one_liner", models.CharField(blank=True, default="", max_length=300)),
                ("website_url", models.URLField(blank=True, default="")),
                ("founded_year", models.PositiveSmallIntegerField(blank=True, null=True)),
                ("sector", models.CharField(blank=True, choices=[("AI", "AI"), ("FinTech", "FinTech"), ("SaaS", "SaaS"), ("HealthTech", "HealthTech"), ("EdTech", "EdTech"), ("Climate", "Climate"), ("Logistics", "Logistics"), ("AgriTech", "AgriTech"), ("DeepTech", "DeepTech"), ("Security", "Security"), ("Other", "Other")], db_index=True, default="", max_length=50)),
                ("stage", models.CharField(blank=True, choices=[("Pre-Seed", "Pre-Seed"), ("Seed", "Seed"), ("Pre-Series A", "Pre-Series A"), ("Series A", "Series A")], db_index=True, default="", max_length=50)),
                ("hq_country", models.CharField(blank=True, default="", max_length=100)),
                ("problem_statement", models.TextField(blank=True, default="")),
                ("solution", models.TextField(blank=True, default="")),
                ("target_market", models.CharField(blank=True, default="", max_length=300)),
                ("business_model", models.CharField(blank=True, choices=[("B2B", "B2B"), ("B2C", "B2C"), ("B2B2C", "B2B2C"), ("Marketplace", "Marketplace"), ("SaaS", "SaaS")], default="", max_length=50)),
                ("revenue_model", models.CharField(blank=True, default="", max_length=200)),
                ("founder1_name", models.CharField(blank=True, default="", max_length=200)),
                ("founder1_role", models.CharField(blank=True, default="", max_length=100)),
                ("founder1_linkedin", models.URLField(blank=True, default="")),
                ("founder2_name", models.CharField(blank=True, default="", max_length=200)),
                ("founder2_role", models.CharField(blank=True, default="", max_length=100)),
                ("founder2_linkedin", models.URLField(blank=True, default="")),
                ("team_size", models.PositiveSmallIntegerField(default=1)),
                ("team_background", models.TextField(blank=True, default="")),
                ("key_advisor", models.CharField(blank=True, default="", max_length=300)),
                ("mrr_arr", models.CharField(blank=True, choices=[("Pre-revenue", "Pre-revenue"), ("$0\u2013$5K", "$0\u2013$5K"), ("$5K\u2013$20K", "$5K\u2013$20K"), ("$20K\u2013$50K", "$20K\u2013$50K"), ("$50K\u2013$100K", "$50K\u2013$100K"), ("$100K+", "$100K+")], default="", max_length=50)),
                ("num_users", models.CharField(blank=True, default="", max_length=200)),
                ("key_milestone", models.CharField(blank=True, default="", max_length=300)),
                ("looking_for", models.JSONField(blank=True, default=list)),
                ("hear_about_us", models.CharField(blank=True, default="", max_length=200)),
                ("anything_else", models.TextField(blank=True, default="")),
                ("status", models.CharField(choices=[("submitted", "Submitted"), ("under_review", "Under Review"), ("interview", "Interview"), ("accepted", "Accepted"), ("declined", "Declined")], db_index=True, default="submitted", max_length=20)),
                ("admin_notes", models.TextField(blank=True, default="")),
            ],
            options={
                "verbose_name": "Application",
                "verbose_name_plural": "Applications",
                "db_table": "shv_applications",
                "ordering": ["-created_at"],
            },
        ),
    ]
