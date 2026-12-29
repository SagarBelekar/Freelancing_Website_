"""Client profile model."""

from django.conf import settings
from django.db import models
from django.db.models import Avg
from core.validators import validate_image_file


class ClientProfile(models.Model):
    """Extended profile for Client/employer accounts."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="client_profile",
    )
    company_name = models.CharField(max_length=150, blank=True)
    profile_photo = models.ImageField(
        upload_to="clients/logos/",
        null=True,
        blank=True,
        validators=[validate_image_file],
    )
    about_company = models.TextField(blank=True)
    industry = models.CharField(max_length=100, blank=True)
    location = models.CharField(max_length=120, blank=True)
    website = models.URLField(blank=True)
    contact_email = models.EmailField(blank=True)
    contact_phone = models.CharField(max_length=30, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
        verbose_name = "Client Profile"
        verbose_name_plural = "Client Profiles"

    @property
    def display_company(self):
        return self.company_name.strip() or self.user.display_name

    @property
    def average_rating(self):
        avg = self.user.reviews_received.aggregate(avg_rating=Avg("rating"))["avg_rating"]
        return round(avg, 1) if avg is not None else 0.0

    @property
    def review_count(self):
        return self.user.reviews_received.count()

    def __str__(self):
        return self.display_company
