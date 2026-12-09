"""Unfold admin for the gateway app."""
import csv

from django.contrib import admin
from django.http import HttpResponse
from unfold.admin import ModelAdmin as UnfoldModelAdmin
from unfold.decorators import action

from .models import (
    Cohort,
    DealRegistration,
    EcosystemEntry,
    Enrollment,
    ImplementationMilestone,
    Lead,
    Offering,
    Partner,
    Program,
    Stat,
    Vendor,
)


class BaseAdmin(UnfoldModelAdmin):
    compressed_fields = True
    warn_unsaved_form = True


@admin.register(Vendor)
class VendorAdmin(BaseAdmin):
    list_display = ["name", "relationship", "exclusivity", "status", "review_date"]
    list_filter = ["status", "relationship", "exclusivity"]
    search_fields = ["name", "category"]
    readonly_fields = ["uuid", "created_at", "updated_at"]
    actions = ["mark_active", "mark_paused"]

    @action(description="Mark selected as active")
    def mark_active(self, request, queryset):
        self.message_user(request, f"{queryset.update(status='active')} vendor(s) active.")

    @action(description="Mark selected as paused")
    def mark_paused(self, request, queryset):
        self.message_user(request, f"{queryset.update(status='paused')} vendor(s) paused.")



@admin.register(Program)
class ProgramAdmin(BaseAdmin):
    list_display = ["name", "vendor", "category", "pillars", "status"]
    list_filter = ["status", "category", "vendor"]
    search_fields = ["name", "key", "vendor__name"]
    readonly_fields = ["uuid", "created_at", "updated_at"]
    list_editable = ["status"]
    actions = ["publish", "pause"]

    @action(description="Publish on Gateway (status active)")
    def publish(self, request, queryset):
        self.message_user(request, f"{queryset.update(status='active')} program(s) now live on Gateway.")

    @action(description="Remove from Gateway (status paused)")
    def pause(self, request, queryset):
        self.message_user(request, f"{queryset.update(status='paused')} program(s) hidden.")



@admin.register(Offering)
class OfferingAdmin(BaseAdmin):
    list_display = ["label", "slug", "type", "program"]
    list_filter = ["type"]
    search_fields = ["label", "slug"]
    readonly_fields = ["uuid", "created_at", "updated_at"]


@admin.register(Partner)
class PartnerAdmin(BaseAdmin):
    list_display = ["name", "type", "country", "locally_registered", "status"]
    list_filter = ["status", "type", "country", "locally_registered"]
    search_fields = ["name", "country"]
    readonly_fields = ["uuid", "created_at", "updated_at"]


@admin.register(Cohort)
class CohortAdmin(BaseAdmin):
    list_display = ["name", "theme", "pillar", "status", "apply_open", "apply_close", "starts_on"]
    list_filter = ["status", "pillar"]
    search_fields = ["name", "theme", "key"]
    readonly_fields = ["uuid", "created_at", "updated_at"]
    list_editable = ["status", "apply_open", "apply_close"]



@admin.register(Enrollment)
class EnrollmentAdmin(BaseAdmin):
    list_display = ["application", "program", "activated_on", "converted_on"]
    list_filter = ["program"]
    readonly_fields = ["uuid", "created_at", "updated_at"]


@admin.register(DealRegistration)
class DealRegistrationAdmin(BaseAdmin):
    list_display = ["company_name", "vendor", "partner", "status", "expires_on"]
    list_filter = ["status", "vendor"]
    search_fields = ["company_name"]
    readonly_fields = ["uuid", "created_at", "updated_at"]


@admin.register(Lead)
class LeadAdmin(BaseAdmin):
    list_display = ["name", "email", "type", "company", "country", "status", "created_at"]
    list_filter = ["status", "type", "country"]
    search_fields = ["name", "email", "company"]
    readonly_fields = ["uuid", "created_at", "updated_at"]
    actions = ["export_csv", "mark_contacted", "mark_qualified", "mark_closed"]
    list_editable = ["status"]

    @action(description="Mark selected as contacted")
    def mark_contacted(self, request, queryset):
        self.message_user(request, f"{queryset.update(status='contacted')} lead(s) contacted.")

    @action(description="Mark selected as qualified")
    def mark_qualified(self, request, queryset):
        self.message_user(request, f"{queryset.update(status='qualified')} lead(s) qualified.")

    @action(description="Mark selected as closed")
    def mark_closed(self, request, queryset):
        self.message_user(request, f"{queryset.update(status='closed')} lead(s) closed.")

    @action(description="Export selected leads to CSV")
    def export_csv(self, request, queryset):
        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="leads.csv"'
        writer = csv.writer(response)
        writer.writerow(
            ["created_at", "type", "name", "email", "company", "country", "status", "source_path", "payload"]
        )
        for lead in queryset:
            writer.writerow(
                [
                    lead.created_at.isoformat(),
                    lead.type,
                    _safe(lead.name),
                    lead.email,
                    _safe(lead.company),
                    _safe(lead.country),
                    lead.status,
                    lead.source_path,
                    _safe(str(lead.payload)),
                ]
            )
        return response


def _safe(value):
    """Neutralise CSV formula injection (cells starting with = + - @)."""
    value = value or ""
    return "'" + value if value[:1] in ("=", "+", "-", "@") else value


@admin.register(Stat)
class StatAdmin(BaseAdmin):
    list_display = ["key", "label", "value", "verified"]
    list_filter = ["verified"]
    readonly_fields = ["uuid", "created_at", "updated_at"]
    list_editable = ["value", "verified"]



@admin.register(EcosystemEntry)
class EcosystemEntryAdmin(BaseAdmin):
    list_display = ["name", "type", "status", "url"]
    list_filter = ["status", "type"]
    search_fields = ["name"]
    readonly_fields = ["uuid", "created_at", "updated_at"]
    list_editable = ["status"]



@admin.register(ImplementationMilestone)
class ImplementationMilestoneAdmin(BaseAdmin):
    list_display = ["title", "application", "status", "due_on", "done_on", "order"]
    list_filter = ["status"]
    search_fields = ["title", "application__startup_name"]
    readonly_fields = ["uuid", "created_at", "updated_at"]
