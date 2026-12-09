"""Confirmation emails. Never raise: a mail failure must not fail the request."""
import logging

from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from django.utils.html import strip_tags

logger = logging.getLogger(__name__)

SUBJECTS = {
    "en": "We received your request — SHV",
    "ar": "استلمنا طلبك — SHV",
}


def send_confirmation(*, to: str, name: str, kind: str, lang: str = "en") -> bool:
    """Send the bilingual 'received' email. Returns True when handed to the mail backend."""
    lang = lang if lang in SUBJECTS else "en"
    try:
        html = render_to_string(
            "emails/lead_received.html", {"name": name, "kind": kind, "lang": lang}
        )
        msg = EmailMultiAlternatives(
            SUBJECTS[lang], strip_tags(html), settings.DEFAULT_FROM_EMAIL, [to]
        )
        msg.attach_alternative(html, "text/html")
        msg.send(fail_silently=False)
        return True
    except Exception:  # noqa: BLE001 - email must never break form submission
        logger.exception("Could not send confirmation email (kind=%s)", kind)
        return False
