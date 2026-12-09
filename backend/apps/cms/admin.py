from django.contrib import admin
from django.http import HttpResponseRedirect
from django.urls import reverse
from unfold.admin import ModelAdmin
from unfold.decorators import action

from .models import Article, PortfolioCompany, SiteSettings, TeamMember, TimelineEntry


class PublishableAdmin(ModelAdmin):
    compressed_fields = True
    warn_unsaved_form = True
    list_filter = ["is_published"]
    list_editable = ["is_published", "order"]
    readonly_fields = ["uuid", "created_at", "updated_at"]
    actions = ["publish", "unpublish"]

    @action(description="Publish selected (show on the site)")
    def publish(self, request, queryset):
        n = queryset.update(is_published=True)
        self.message_user(request, f"{n} published.")

    @action(description="Unpublish selected (hide from the site)")
    def unpublish(self, request, queryset):
        n = queryset.update(is_published=False)
        self.message_user(request, f"{n} hidden.")


@admin.register(PortfolioCompany)
class PortfolioCompanyAdmin(PublishableAdmin):
    list_display = ["name", "sector", "stage", "country", "cohort", "featured", "is_published", "order"]
    list_filter = ["is_published", "featured", "sector", "stage", "region"]
    search_fields = ["name", "one_liner", "country"]


@admin.register(TeamMember)
class TeamMemberAdmin(PublishableAdmin):
    list_display = ["name", "role", "is_published", "order"]
    search_fields = ["name", "role"]


@admin.register(TimelineEntry)
class TimelineEntryAdmin(PublishableAdmin):
    list_display = ["year", "title", "is_published", "order"]
    search_fields = ["title"]


@admin.register(Article)
class ArticleAdmin(PublishableAdmin):
    list_display = ["title", "category", "author", "published_at", "featured", "is_published", "order"]
    list_filter = ["is_published", "featured", "category"]
    search_fields = ["title", "excerpt", "author"]
    prepopulated_fields = {"slug": ("title",)}


@admin.register(SiteSettings)
class SiteSettingsAdmin(ModelAdmin):
    """A single row: the list page jumps straight to it."""

    compressed_fields = True
    readonly_fields = ["uuid", "created_at", "updated_at"]
    fieldsets = (
        ("Contact", {"fields": ("contact_email", "linkedin_url", "x_url", "instagram_url")}),
        ("Announcement bar", {"fields": ("announcement", "announcement_ar", "announcement_url")}),
        ("Pages and forms", {"fields": ("show_games", "show_insights", "show_events", "show_invest", "applications_paused")}),
    )

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

    def changelist_view(self, request, extra_context=None):
        obj = SiteSettings.load()
        return HttpResponseRedirect(reverse("admin:cms_sitesettings_change", args=[obj.pk]))
