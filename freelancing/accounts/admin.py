from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("username", "email", "first_name", "last_name", "role", "is_active", "is_staff", "date_joined")
    list_filter = ("role", "is_active", "is_staff", "is_superuser", "date_joined")
    search_fields = ("username", "email", "first_name", "last_name")
    ordering = ("-date_joined",)

    fieldsets = BaseUserAdmin.fieldsets + (
        (
            "FreelanceHub Role & Status",
            {"fields": ("role", "is_email_verified")},
        ),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        (
            "FreelanceHub Details",
            {"fields": ("email", "first_name", "last_name", "role")},
        ),
    )
