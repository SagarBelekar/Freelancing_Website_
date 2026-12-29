from django.contrib import admin
from .models import ContactMessage, Report


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("subject", "name", "email", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("name", "email", "subject", "message")
    readonly_fields = ("created_at", "updated_at")
    list_editable = ("status",)


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ("id", "reporter", "reason", "status", "reported_user", "reported_project", "created_at")
    list_filter = ("status", "reason", "created_at")
    search_fields = ("reporter__username", "description", "admin_notes")
    readonly_fields = ("created_at", "updated_at")
    list_editable = ("status",)
