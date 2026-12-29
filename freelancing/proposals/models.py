"""Proposal and bidding model."""

from decimal import Decimal
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models


class Proposal(models.Model):
    """A bid/proposal submitted by a freelancer for an open project."""

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        ACCEPTED = "ACCEPTED", "Accepted"
        REJECTED = "REJECTED", "Rejected"
        WITHDRAWN = "WITHDRAWN", "Withdrawn"

    project = models.ForeignKey(
        "projects.Project",
        on_delete=models.CASCADE,
        related_name="proposals",
    )
    freelancer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="submitted_proposals",
    )
    cover_letter = models.TextField()
    proposed_budget = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("1.00"))],
    )
    estimated_delivery_days = models.PositiveIntegerField(
        validators=[MinValueValidator(1)],
        help_text="Estimated number of days to complete the project.",
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Proposal"
        verbose_name_plural = "Proposals"
        constraints = [
            models.UniqueConstraint(
                fields=["project", "freelancer"],
                name="unique_proposal_per_project_freelancer",
            )
        ]
        indexes = [
            models.Index(fields=["project", "status"]),
            models.Index(fields=["freelancer", "status"]),
        ]

    def clean(self):
        super().clean()
        if self.project_id and self.freelancer_id:
            if self.project.client_id == self.freelancer_id:
                raise ValidationError("You cannot submit a proposal to your own project.")
            if not self.pk and self.project.status != "OPEN":
                raise ValidationError("Proposals can only be submitted to open projects.")

    @property
    def can_edit(self):
        return self.status == self.Status.PENDING

    @property
    def can_withdraw(self):
        return self.status == self.Status.PENDING

    def __str__(self):
        return f"Proposal by {self.freelancer.display_name} for {self.project.title} (${self.proposed_budget})"
