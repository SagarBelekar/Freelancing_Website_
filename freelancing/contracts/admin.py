from django.contrib import admin
from .models import Contract, RevisionRequest, WorkSubmission


class WorkSubmissionInline(admin.StackedInline):
    model = WorkSubmission
    extra = 0
    readonly_fields = ("version", "submitted_at", "reviewed_at")


@admin.register(Contract)
class ContractAdmin(admin.ModelAdmin):
    list_display = ("id", "project", "client", "freelancer", "contract_amount", "status", "start_date", "expected_completion_date")
    list_filter = ("status", "start_date")
    search_fields = ("project__title", "client__username", "freelancer__username")
    readonly_fields = ("start_date", "created_at", "updated_at")
    inlines = [WorkSubmissionInline]


@admin.register(WorkSubmission)
class WorkSubmissionAdmin(admin.ModelAdmin):
    list_display = ("title", "contract", "version", "submitted_by", "status", "submitted_at")
    list_filter = ("status", "submitted_at")
    search_fields = ("title", "description", "contract__project__title")
    readonly_fields = ("version", "submitted_at", "reviewed_at")


@admin.register(RevisionRequest)
class RevisionRequestAdmin(admin.ModelAdmin):
    list_display = ("id", "submission", "requested_by", "is_resolved", "created_at")
    list_filter = ("is_resolved", "created_at")
    search_fields = ("feedback", "requested_by__username")
