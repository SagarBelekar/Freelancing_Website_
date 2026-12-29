"""Contract workflow models: Contract, WorkSubmission, and RevisionRequest."""

from decimal import Decimal
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models
from core.validators import validate_document_file


class Contract(models.Model):
    """Represents an active, completed, or cancelled engagement between client and freelancer."""

    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    client = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="client_contracts",
    )
    freelancer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="freelancer_contracts",
    )
    project = models.ForeignKey(
        "projects.Project",
        on_delete=models.CASCADE,
        related_name="contracts",
    )
    accepted_proposal = models.OneToOneField(
        "proposals.Proposal",
        on_delete=models.PROTECT,
        related_name="contract",
    )
    contract_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("1.00"))],
    )
    start_date = models.DateField(auto_now_add=True)
    expected_completion_date = models.DateField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
        db_index=True,
    )
    terms_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Contract"
        verbose_name_plural = "Contracts"
        indexes = [
            models.Index(fields=["client", "status"]),
            models.Index(fields=["freelancer", "status"]),
            models.Index(fields=["project", "status"]),
        ]

    def clean(self):
        super().clean()
        if self.client_id and self.freelancer_id and self.client_id == self.freelancer_id:
            raise ValidationError("Client and freelancer cannot be the same user.")
        if self.expected_completion_date and self.start_date:
            if self.expected_completion_date < self.start_date:
                raise ValidationError(
                    {"expected_completion_date": "Expected completion date cannot precede the start date."}
                )

    @property
    def latest_submission(self):
        return self.submissions.order_by("-version", "-submitted_at").first()

    def is_participant(self, user):
        return user.is_authenticated and user.pk in (self.client_id, self.freelancer_id)

    def __str__(self):
        return f"Contract #{self.pk}: {self.project.title} ({self.get_status_display()})"


def submission_upload_path(instance, filename):
    return f"contracts/{instance.contract_id}/submissions/v{instance.version}_{filename}"


class WorkSubmission(models.Model):
    """A deliverable submission made by a freelancer against an active contract."""

    class Status(models.TextChoices):
        SUBMITTED = "SUBMITTED", "Pending Review"
        REVISION_REQUESTED = "REVISION_REQUESTED", "Revision Requested"
        APPROVED = "APPROVED", "Approved"

    contract = models.ForeignKey(
        Contract,
        on_delete=models.CASCADE,
        related_name="submissions",
    )
    submitted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="work_submissions",
    )
    version = models.PositiveIntegerField(default=1)
    title = models.CharField(max_length=180)
    description = models.TextField()
    attachment = models.FileField(
        upload_to=submission_upload_path,
        null=True,
        blank=True,
        validators=[validate_document_file],
    )
    external_link = models.URLField(blank=True)
    status = models.CharField(
        max_length=25,
        choices=Status.choices,
        default=Status.SUBMITTED,
        db_index=True,
    )
    submitted_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-version", "-submitted_at"]
        verbose_name = "Work Submission"
        verbose_name_plural = "Work Submissions"
        constraints = [
            models.UniqueConstraint(
                fields=["contract", "version"],
                name="unique_contract_submission_version",
            )
        ]

    def save(self, *args, **kwargs):
        if not self.pk and self.contract_id and self.version == 1:
            last = (
                WorkSubmission.objects.filter(contract_id=self.contract_id)
                .order_by("-version")
                .first()
            )
            if last:
                self.version = last.version + 1
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.contract.project.title} — v{self.version}: {self.title}"


class RevisionRequest(models.Model):
    """A client's request for changes on a specific work submission."""

    submission = models.ForeignKey(
        WorkSubmission,
        on_delete=models.CASCADE,
        related_name="revision_requests",
    )
    requested_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="revision_requests_made",
    )
    feedback = models.TextField()
    is_resolved = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Revision Request"
        verbose_name_plural = "Revision Requests"

    def __str__(self):
        return f"Revision for {self.submission} ({'Resolved' if self.is_resolved else 'Open'})"
