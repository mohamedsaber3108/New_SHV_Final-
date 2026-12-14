"""Numbers for the admin home page (UNFOLD DASHBOARD_CALLBACK). Read-only queries."""
from datetime import timedelta

from django.db.models import Count
from django.urls import reverse
from django.utils import timezone

from apps.applications.models import Application
from apps.events.models import Event
from apps.gateway.models import Cohort, EcosystemEntry, Lead, Program, Stat

from .models import Article, PortfolioCompany, SiteSettings, TeamMember, TimelineEntry


def _admin(model, query=""):
    meta = model._meta
    return reverse(f"admin:{meta.app_label}_{meta.model_name}_changelist") + (f"?{query}" if query else "")


def dashboard_callback(request, context):
    now = timezone.now()
    week = now - timedelta(days=7)

    leads_new = Lead.objects.filter(status=Lead.Status.NEW).count()
    apps_new = Application.objects.filter(status=Application.STATUS_SUBMITTED).count()

    kpis = [
        {"label": "New leads", "value": leads_new, "sub": f"{Lead.objects.filter(created_at__gte=week).count()} in the last 7 days",
         "link": _admin(Lead, "status__exact=new")},
        {"label": "New applications", "value": apps_new,
         "sub": f"{Application.objects.filter(created_at__gte=week).count()} in the last 7 days",
         "link": _admin(Application, "status__exact=submitted")},
        {"label": "Live programs", "value": Program.objects.filter(status="active").count(),
         "sub": f"{Program.objects.count()} in the pipeline", "link": _admin(Program)},
        {"label": "Public cohorts", "value": Cohort.objects.exclude(status=Cohort.Status.IDEA).count(),
         "sub": "Draft cohorts show as dates TBA", "link": _admin(Cohort)},
    ]

    by_type = dict(Lead.objects.values_list("type").annotate(n=Count("id")))
    leads_by_type = [{"label": label, "value": by_type.get(value, 0), "link": _admin(Lead, f"type__exact={value}")}
                     for value, label in Lead.Type.choices]
    by_status = dict(Application.objects.values_list("status").annotate(n=Count("id")))
    apps_by_status = [{"label": label, "value": by_status.get(value, 0),
                       "link": _admin(Application, f"status__exact={value}")}
                      for value, label in Application.STATUS_CHOICES]

    # What the public site shows right now, and what is still waiting for you to confirm.
    def row(name, model, live, total, query):
        return {"name": name, "live": live, "waiting": total - live, "link": _admin(model, query)}

    site = SiteSettings.load()
    published = [
        row("Programs (Gateway)", Program, Program.objects.filter(status="active").count(), Program.objects.count(), "status__exact=target"),
        row("Stats bar", Stat, Stat.objects.filter(verified=True).exclude(value=None).exclude(value=0).count(), Stat.objects.count(), "verified__exact=0"),
        row("Ecosystem logos", EcosystemEntry, EcosystemEntry.objects.filter(status="active").count(), EcosystemEntry.objects.count(), "status__exact=unconfirmed"),
        row("Portfolio companies", PortfolioCompany, PortfolioCompany.objects.filter(is_published=True).count(), PortfolioCompany.objects.count(), "is_published__exact=0"),
        row("Team", TeamMember, TeamMember.objects.filter(is_published=True).count(), TeamMember.objects.count(), "is_published__exact=0"),
        row("Timeline", TimelineEntry, TimelineEntry.objects.filter(is_published=True).count(), TimelineEntry.objects.count(), "is_published__exact=0"),
        row("Insights", Article, Article.objects.filter(is_published=True).count(), Article.objects.count(), "is_published__exact=0"),
        row("Events", Event, Event.objects.filter(is_published=True).count(), Event.objects.count(), "is_published__exact=0"),
    ]

    latest_leads = [
        {"who": f"{lead.name} ({lead.company})" if lead.company else lead.name, "type": lead.get_type_display(),
         "when": lead.created_at, "link": reverse("admin:gateway_lead_change", args=[lead.pk])}
        for lead in Lead.objects.order_by("-created_at")[:8]
    ]
    latest_apps = [
        {"who": a.startup_name, "type": a.get_status_display(), "when": a.created_at,
         "link": reverse("admin:applications_application_change", args=[a.pk])}
        for a in Application.objects.order_by("-created_at")[:8]
    ]

    context.update({
        "kpis": kpis,
        "leads_by_type": leads_by_type,
        "apps_by_status": apps_by_status,
        "published": published,
        "latest_leads": latest_leads,
        "latest_apps": latest_apps,
        "site": site,
        "site_link": reverse("admin:cms_sitesettings_change", args=[site.pk]),
    })
    return context
