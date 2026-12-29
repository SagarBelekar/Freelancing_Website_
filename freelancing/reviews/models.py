"""Reviews and ratings model."""

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Review(models.Model):
    """Mutual 1–5 star reviews submitted after a contract is completed."""

    contract = models.ForeignKey(
        "contracts.Contract",
        on_delete=models.CASCADE,
        related_name="reviews",
    )
    reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="reviews_given",
    )
    reviewee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="reviews_received",
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        help_text="Rating from 1 (lowest) to 5 (highest).",
    )
    comment = models.TextField(max_length=2000)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Review"
        verbose_name_plural = "Reviews"
        constraints = [
            models.UniqueConstraint(
                fields=["contract", "reviewer"],
                name="unique_review_per_contract_reviewer",
            )
        ]
        indexes = [
            models.Index(fields=["reviewee", "rating"]),
        ]

    def clean(self):
        super().clean()
        if self.reviewer_id and self.reviewee_id and self.reviewer_id == self.reviewee_id:
            raise ValidationError("You cannot review yourself.")
        if self.contract_id:
            if self.contract.status != "COMPLETED":
                raise ValidationError("Reviews can only be submitted for completed contracts.")
            participants = {self.contract.client_id, self.contract.freelancer_id}
            if self.reviewer_id and self.reviewer_id not in participants:
                raise ValidationError("Only contract participants can submit a review.")
            if self.reviewee_id and self.reviewee_id not in participants:
                raise ValidationError("Reviewee must be a participant of this contract.")

    def __str__(self):
        return f"{self.rating}/5 — {self.reviewer.username} -> {self.reviewee.username} (Contract #{self.contract_id})"
