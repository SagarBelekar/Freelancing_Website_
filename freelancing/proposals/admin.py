from django.contrib import admin
from .models import Proposal


@admin.register(Proposal)
class ProposalAdmin(admin.ModelAdmin):
    list_display = ("project", "freelancer", "proposed_budget", "estimated_delivery_days", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("project__title", "freelancer__username", "freelancer__email", "cover_letter")
    readonly_fields = ("created_at", "updated_at")
    list_editable = ("status",)
