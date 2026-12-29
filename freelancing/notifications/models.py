"""In-website notification system model."""

from django.conf import settings
from django.db import models


class Notification(models.Model):
    """Stores event notifications delivered to users across FreelanceHub."""

    class NotificationType(models.TextChoices):
        PROPOSAL_RECEIVED = "PROPOSAL_RECEIVED", "New Proposal Received"
        PROPOSAL_ACCEPTED = "PROPOSAL_ACCEPTED", "Proposal Accepted"
        PROPOSAL_REJECTED = "PROPOSAL_REJECTED", "Proposal Rejected"
        NEW_MESSAGE = "NEW_MESSAGE", "New Message Received"
        CONTRACT_STARTED = "CONTRACT_STARTED", "Contract Started"
        WORK_SUBMITTED = "WORK_SUBMITTED", "Work Submitted"
        REVISION_REQUESTED = "REVISION_REQUESTED", "Revision Requested"
        WORK_APPROVED = "WORK_APPROVED", "Work Approved"
        CONTRACT_COMPLETED = "CONTRACT_COMPLETED", "Contract Completed"
        NEW_REVIEW = "NEW_REVIEW", "New Review Received"
        SYSTEM = "SYSTEM", "System Announcement"

    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="triggered_notifications",
    )
    notification_type = models.CharField(
        max_length=30,
        choices=NotificationType.choices,
        default=NotificationType.SYSTEM,
        db_index=True,
    )
    title = models.CharField(max_length=150)
    message = models.TextField(max_length=500)
    link_url = models.CharField(max_length=300, blank=True)
    is_read = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Notification"
        verbose_name_plural = "Notifications"
        indexes = [
            models.Index(fields=["recipient", "is_read", "created_at"]),
        ]

    @property
    def icon_class(self):
        icons = {
            self.NotificationType.PROPOSAL_RECEIVED: "bi-file-earmark-plus text-primary",
            self.NotificationType.PROPOSAL_ACCEPTED: "bi-check-circle-fill text-success",
            self.NotificationType.PROPOSAL_REJECTED: "bi-x-circle text-danger",
            self.NotificationType.NEW_MESSAGE: "bi-chat-dots-fill text-primary",
            self.NotificationType.CONTRACT_STARTED: "bi-briefcase-fill text-success",
            self.NotificationType.WORK_SUBMITTED: "bi-cloud-upload-fill text-info",
            self.NotificationType.REVISION_REQUESTED: "bi-arrow-repeat text-warning",
            self.NotificationType.WORK_APPROVED: "bi-patch-check-fill text-success",
            self.NotificationType.CONTRACT_COMPLETED: "bi-trophy-fill text-warning",
            self.NotificationType.NEW_REVIEW: "bi-star-fill text-warning",
            self.NotificationType.SYSTEM: "bi-bell-fill text-secondary",
        }
        return icons.get(self.notification_type, "bi-bell-fill text-secondary")

    def __str__(self):
        return f"[{self.recipient.username}] {self.title}"
