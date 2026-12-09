"""Load content/data/*.json into the gateway tables. Safe to run repeatedly.

Rules that keep re-runs from undoing admin work:
- Content fields are refreshed from the JSON files.
- `status`, `verified` and `value` are only set when a row is first created.
"""
import json
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.gateway.models import Cohort, EcosystemEntry, Offering, Program, Stat, Vendor

COHORT_STATUS = {"draft": Cohort.Status.DRAFT, "idea": Cohort.Status.IDEA}


class Command(BaseCommand):
    help = "Seed gateway data from content/data/*.json (idempotent)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--path",
            default=str(Path(settings.BASE_DIR).parent / "content" / "data"),
            help="Folder with the JSON files (default: <repo>/content/data).",
        )

    def handle(self, *args, **options):
        base = Path(options["path"])
        if not base.is_dir():
            raise CommandError(f"Data folder not found: {base}")
        with transaction.atomic():
            counts = {
                "programs": self.seed_programs(base),
                "offerings": self.seed_offerings(base),
                "cohorts": self.seed_cohorts(base),
                "stats": self.seed_stats(base),
                "ecosystem": self.seed_ecosystem(base),
            }
        self.stdout.write(self.style.SUCCESS("Seeded: " + ", ".join(f"{k}={v}" for k, v in counts.items())))

    @staticmethod
    def load(base, name, key):
        path = base / name
        if not path.exists():
            return []
        return json.loads(path.read_text(encoding="utf-8")).get(key, [])

    def seed_programs(self, base):
        rows = self.load(base, "programs.json", "programs")
        for row in rows:
            vendor, _ = Vendor.objects.get_or_create(
                name=row["vendor"],
                defaults={"category": row.get("category", ""), "status": row.get("status", "target")},
            )
            pillars = row.get("pillar", [])
            program, created = Program.objects.get_or_create(
                key=row["id"],
                defaults={
                    "vendor": vendor,
                    "name": row["program"],
                    "status": row.get("status", "target"),
                },
            )
            program.vendor = vendor
            program.name = row["program"]
            program.pillars = pillars if isinstance(pillars, list) else [pillars]
            program.category = row.get("category", "")
            program.public_benefit = row.get("public_benefit", "")
            program.shv_role = row.get("shv_role", "")
            program.save()
        return len(rows)

    def seed_offerings(self, base):
        rows = self.load(base, "offerings.json", "offerings")
        for row in rows:
            Offering.objects.update_or_create(
                slug=row["id"], defaults={"label": row["label"], "type": row.get("type", "program")}
            )
        return len(rows)

    def seed_cohorts(self, base):
        rows = self.load(base, "cohorts.json", "cohorts")
        for row in rows:
            if Cohort.objects.filter(key=row["id"]).exists():
                self._refresh_cohort(row)
                continue
            Cohort.objects.create(
                key=row["id"],
                name=row["name"],
                theme=row.get("theme", ""),
                pillar=row.get("pillar", "tech"),
                size_target=row.get("size_target"),
                weeks=row.get("weeks"),
                apply_open=row.get("apply_open"),
                apply_close=row.get("apply_close"),
                starts_on=row.get("starts_on"),
                ends_on=row.get("ends_on"),
                status=COHORT_STATUS.get(row.get("status"), Cohort.Status.SCHEDULED),
            )
        return len(rows)

    @staticmethod
    def _refresh_cohort(row):
        """Existing cohort: refresh copy only; dates and status belong to the admin."""
        Cohort.objects.filter(key=row["id"]).update(
            name=row["name"],
            theme=row.get("theme", ""),
            pillar=row.get("pillar", "tech"),
            size_target=row.get("size_target"),
            weeks=row.get("weeks"),
        )

    def seed_stats(self, base):
        rows = self.load(base, "stats.json", "stats")
        for row in rows:
            stat, created = Stat.objects.get_or_create(
                key=row["key"],
                defaults={
                    "label": row["label"],
                    "value": row.get("value"),
                    "verified": bool(row.get("verified", False)),
                    "prefix": row.get("prefix", ""),
                    "suffix": row.get("suffix", ""),
                },
            )
            if not created and stat.label != row["label"]:
                stat.label = row["label"]
                stat.save(update_fields=["label", "updated_at"])
        return len(rows)

    def seed_ecosystem(self, base):
        rows = self.load(base, "ecosystem.json", "ecosystem")
        for row in rows:
            entry, created = EcosystemEntry.objects.get_or_create(
                name=row["name"],
                defaults={"type": row.get("type", ""), "status": row.get("status", "unconfirmed")},
            )
            if not created and entry.type != row.get("type", entry.type):
                entry.type = row.get("type", entry.type)
                entry.save(update_fields=["type", "updated_at"])
        return len(rows)
