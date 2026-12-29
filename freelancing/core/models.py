"""Core platform models: ContactMessage and Report."""

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models


class ContactMessage(models.Model):
    """Stores contact form submissions for admin review and follow-up."""

    class Status(models.TextChoices):
        NEW = "NEW", "New"
        READ = "READ", "Read"
        REPLIED = "REPLIED", "Replied"
        ARCHIVED = "ARCHIVED", "Archived"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="contact_messages",
    )
    name = models.CharField(max_length=120)
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    message = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.NEW,
        db_index=True,
    )
    admin_reply = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Contact Message"
        verbose_name_plural = "Contact Messages"

    def __str__(self):
        return f"{self.subject} — {self.name} ({self.get_status_display()})"


class Report(models.Model):
    """Stores user-submitted reports against users, projects, or reviews."""

    class Reason(models.TextChoices):
        SPAM = "SPAM", "Spam or Misleading"
        FRAUD = "FRAUD", "Fraud or Scam"
        INAPPROPRIATE = "INAPPROPRIATE", "Inappropriate Content"
        HARASSMENT = "HARASSMENT", "Harassment or Abuse"
        COPYRIGHT = "COPYRIGHT", "Copyright / Intellectual Property"
        OTHER = "OTHER", "Other"

    class Status(models.TextChoices):
        OPEN = "OPEN", "Open"
        INVESTIGATING = "INVESTIGATING", "Investigating"
        RESOLVED = "RESOLVED", "Resolved"
        DISMISSED = "DISMISSED", "Dismissed"

    reporter = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="submitted_reports",
    )
    reported_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reports_against",
    )
    reported_project = models.ForeignKey(
        "projects.Project",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reports",
    )
    reported_review = models.ForeignKey(
        "reviews.Review",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reports",
    )
    reason = models.CharField(
        max_length=25,
        choices=Reason.choices,
        default=Reason.OTHER,
    )
    description = models.TextField(max_length=2000)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.OPEN,
        db_index=True,
    )
    admin_notes = models.TextField(blank=True)
    resolved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="resolved_reports",
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Report"
        verbose_name_plural = "Reports"
        indexes = [
            models.Index(fields=["status", "created_at"]),
        ]

    def clean(self):
        super().clean()
        if not any([self.reported_user, self.reported_project, self.reported_review]):
            raise ValidationError(
                "A report must target at least one user, project, or review."
            )
        if self.reported_user_id and self.reported_user_id == self.reporter_id:
            raise ValidationError("You cannot report your own account.")

    def __str__(self):
        target = (
            f"User: {self.reported_user}"
            if self.reported_user
            else f"Project: {self.reported_project}"
            if self.reported_project
            else f"Review #{self.reported_review_id}"
        )
        return f"Report #{self.pk} ({self.get_reason_display()}) -> {target}"
