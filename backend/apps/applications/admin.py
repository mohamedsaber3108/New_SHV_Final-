"""Admin registration for the applications app."""
from django.contrib import admin
from unfold.admin import ModelAdmin as UnfoldModelAdmin
from unfold.decorators import action

from .models import Application, ApplicationStatusChange


class StatusHistoryInline(admin.TabularInline):
    """Read-only log of every status the application entered."""

    model = ApplicationStatusChange
    extra = 0
    can_delete = False
    fields = ("status", "changed_at", "changed_by")
    readonly_fields = fields

    def has_add_permission(self, request, obj=None):
        return False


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
    inlines = [StatusHistoryInline]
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

    def save_model(self, request, obj, form, change):
        obj._changed_by = request.user
        super().save_model(request, obj, form, change)

    @staticmethod
    def _set_status(request, queryset, status):
        # One save per row (not queryset.update) so every change lands in the status history.
        return sum(1 for app in queryset if app.set_status(status, by=request.user))

    @action(description="Mark selected as Under Review")
    def mark_under_review(self, request, queryset):
        updated = self._set_status(request, queryset, Application.STATUS_UNDER_REVIEW)
        self.message_user(request, f"{updated} application(s) marked as Under Review.")

    @action(description="Mark selected as Accepted")
    def mark_accepted(self, request, queryset):
        updated = self._set_status(request, queryset, Application.STATUS_ACCEPTED)
        self.message_user(request, f"{updated} application(s) accepted.")

    @action(description="Mark selected as Declined")
    def mark_declined(self, request, queryset):
        updated = self._set_status(request, queryset, Application.STATUS_DECLINED)
        self.message_user(request, f"{updated} application(s) declined.")

    actions = ["mark_under_review", "mark_accepted", "mark_declined"]
