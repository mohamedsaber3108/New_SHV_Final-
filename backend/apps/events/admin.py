"""Admin registration for the events app."""
from django.contrib import admin
from unfold.admin import ModelAdmin as UnfoldModelAdmin
from unfold.decorators import action

from .models import Event


@admin.register(Event)
class EventAdmin(UnfoldModelAdmin):
    list_display = ["title", "date", "location", "is_published", "created_at"]
    list_filter = ["is_published", "date"]
    search_fields = ["title", "location"]
    ordering = ["-date"]
    readonly_fields = ["uuid", "created_at", "updated_at"]
    compressed_fields = True
    warn_unsaved_form = True

    fieldsets = (
        (None, {
            "fields": ("uuid", "title", "title_ar", "date", "location", "description", "description_ar", "registration_url", "tags", "is_published")
        }),
        ("Metadata", {
            "fields": ("created_at", "updated_at")
        }),
    )

    @action(description="Publish selected events")
    def publish_events(self, request, queryset):
        queryset.update(is_published=True)
        self.message_user(request, f"Published {queryset.count()} event(s).")

    @action(description="Unpublish selected events")
    def unpublish_events(self, request, queryset):
        queryset.update(is_published=False)
        self.message_user(request, f"Unpublished {queryset.count()} event(s).")

    actions = ["publish_events", "unpublish_events"]
