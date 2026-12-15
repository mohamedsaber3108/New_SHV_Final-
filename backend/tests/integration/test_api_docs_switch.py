"""API_DOCS_PUBLIC switch. drf-spectacular reads permissions when its views are imported, so the
private case runs in a fresh process with the env var set, exactly as at server start."""
import os
import subprocess
import sys
from pathlib import Path

import pytest

BACKEND = Path(__file__).resolve().parents[2]
SNIPPET = (
    "import django; django.setup();"
    "from rest_framework.test import APIClient;"
    "print(APIClient().get('/api/schema/').status_code)"
)


@pytest.mark.django_db
def test_schema_public_by_default(api_client):
    assert api_client.get("/api/schema/").status_code == 200


def test_schema_hidden_from_anonymous_when_private():
    env = {**os.environ, "API_DOCS_PUBLIC": "False", "ALLOWED_HOSTS": "testserver", "DJANGO_SETTINGS_MODULE": "config.settings.test"}
    out = subprocess.run([sys.executable, "-c", SNIPPET], cwd=BACKEND, env=env, capture_output=True, text=True, timeout=120)
    assert out.returncode == 0, out.stderr[-2000:]
    assert out.stdout.strip().splitlines()[-1] in ("401", "403")
