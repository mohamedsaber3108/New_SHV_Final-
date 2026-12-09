"""Admin registration for the applications app."""
from django.contrib import admin
from unfold.admin import ModelAdmin as UnfoldModelAdmin
from unfold.decorators import action

from .models import Application


@admin.register(Application)
class ApplicationAdmin(UnfoldModelAdmin):
    list_display = [
        "startup_name",
        "sector",
        "stage",
        "hq_country",
        "status",
        "user",
        "created_at",
    ]
    list_filter = ["status", "sector", "stage", "track", "cohort"]
    filter_horizontal = ["offerings"]
    search_fields = ["startup_name", "founder1_name", "user__email"]
    ordering = ["-created_at"]
    readonly_fields = ["uuid", "looking_for", "created_at", "updated_at"]  # looking_for is deprecated
    compressed_fields = True
    warn_unsaved_form = True

    fieldsets = (
        ("Company Basics", {
            "fields": (
                "uuid", "user", "startup_name", "one_liner", "website_url",
                "founded_year", "sector", "stage", "hq_country",
            )
        }),
        ("Problem & Solution", {
            "fields": (
                "problem_statement", "solution", "target_market",
                "business_model", "revenue_model",
            )
        }),
        ("Team", {
            "fields": (
                "founder1_name", "founder1_role", "founder1_linkedin",
                "founder2_name", "founder2_role", "founder2_linkedin",
                "team_size", "team_background", "key_advisor",
            )
        }),
        ("Traction & Ask", {
            "fields": (
                "mrr_arr", "num_users", "key_milestone",
                "looking_for", "offerings", "hear_about_us", "anything_else",
            )
        }),
        ("Gateway", {
            "fields": (
                "track", "cohort", "tools_in_use", "ai_use_case",
                "languages_needed", "contact_email",
            )
        }),
        ("Review", {
            "fields": ("status", "admin_notes", "created_at", "updated_at")
        }),
    )

    @action(description="Mark selected as Under Review")
    def mark_under_review(self, request, queryset):
        updated = queryset.update(status=Application.STATUS_UNDER_REVIEW)
        self.message_user(request, f"{updated} application(s) marked as Under Review.")

    @action(description="Mark selected as Accepted")
    def mark_accepted(self, request, queryset):
        updated = queryset.update(status=Application.STATUS_ACCEPTED)
        self.message_user(request, f"{updated} application(s) accepted.")

    @action(description="Mark selected as Declined")
    def mark_declined(self, request, queryset):
        updated = queryset.update(status=Application.STATUS_DECLINED)
        self.message_user(request, f"{updated} application(s) declined.")

    actions = ["mark_under_review", "mark_accepted", "mark_declined"]
