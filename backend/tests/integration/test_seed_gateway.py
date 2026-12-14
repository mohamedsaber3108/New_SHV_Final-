import pytest
from django.core.management import call_command

from apps.gateway.models import Cohort, EcosystemEntry, Offering, Program, Stat, Vendor


@pytest.mark.django_db
class TestSeedGateway:
    def test_seed_loads_content_and_is_idempotent(self):
        call_command("seed_gateway")
        counts = [m.objects.count() for m in (Vendor, Program, Offering, Cohort, Stat, EcosystemEntry)]
        call_command("seed_gateway")
        assert [m.objects.count() for m in (Vendor, Program, Offering, Cohort, Stat, EcosystemEntry)] == counts
        assert all(c > 0 for c in counts)

    def test_seed_publishes_nothing_by_default(self):
        call_command("seed_gateway")
        assert not Program.objects.exclude(status="target").exists()
        assert not Stat.objects.filter(verified=True).exists()
        assert not EcosystemEntry.objects.filter(status="active").exists()
        assert Cohort.objects.get(key="g01").status == "idea"

    def test_reseed_keeps_admin_changes(self):
        call_command("seed_gateway")
        Program.objects.filter(key="aws-activate").update(status="active")
        Stat.objects.filter(key="countries").update(value=7, verified=True)
        Cohort.objects.filter(key="c01").update(status="scheduled")
        call_command("seed_gateway")
        assert Program.objects.get(key="aws-activate").status == "active"
        assert Stat.objects.get(key="countries").verified is True
        assert Cohort.objects.get(key="c01").status == "scheduled"

    def test_missing_folder_errors(self, tmp_path):
        from django.core.management.base import CommandError

        with pytest.raises(CommandError):
            call_command("seed_gateway", path=str(tmp_path / "nope"))
