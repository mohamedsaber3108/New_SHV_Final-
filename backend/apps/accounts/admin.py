"""Admin registration for the accounts app."""
from django.contrib import admin
from django.utils.translation import gettext_lazy as _
from unfold.admin import ModelAdmin as UnfoldModelAdmin
from unfold.decorators import action

from .models import User


@admin.register(User)
class UserAdmin(UnfoldModelAdmin):
    list_display = [
        "email",
        "full_name",
        "role",
        "status",
        "is_active",
        "is_deleted",
        "created_at",
    ]
    list_filter = ["role", "status", "is_active", "is_deleted", "is_staff"]
    search_fields = ["email", "first_name", "last_name"]
    ordering = ["-created_at"]
    readonly_fields = ["uuid", "created_at", "updated_at", "deleted_at", "last_login"]
    compressed_fields = True
    warn_unsaved_form = True

    fieldsets = (
        (None, {"fields": ("email", "password")}),
        (_("Personal info"), {"fields": ("first_name", "last_name", "avatar", "linkedin_url")}),
        (_("Role & Status"), {"fields": ("role", "status")}),
        (_("Notifications"), {"fields": ("notif_email", "notif_updates", "notif_events")}),
        (_("Permissions"), {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        (_("Soft delete"), {"fields": ("is_deleted", "deleted_at")}),
        (_("Metadata"), {"fields": ("uuid", "last_login", "created_at", "updated_at")}),
    )

    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("email", "first_name", "last_name", "password1", "password2", "role"),
        }),
    )

    @action(description="Suspend selected users")
    def suspend_users(self, request, queryset):
        queryset.update(status=User.STATUS_SUSPENDED, is_active=False)
        self.message_user(request, f"Suspended {queryset.count()} user(s).")

    @action(description="Activate selected users")
    def activate_users(self, request, queryset):
        queryset.update(status=User.STATUS_ACTIVE, is_active=True)
        self.message_user(request, f"Activated {queryset.count()} user(s).")

    actions = ["suspend_users", "activate_users"]
