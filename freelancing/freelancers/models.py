"""Freelancer models: FreelancerProfile, FreelancerSkill, and Portfolio."""

from decimal import Decimal
from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import Avg
from core.validators import validate_image_file
from projects.models import Skill


class FreelancerProfile(models.Model):
    """Extended professional profile for Freelancer users."""

    class Availability(models.TextChoices):
        AVAILABLE = "AVAILABLE", "Available for Work"
        BUSY = "BUSY", "Limited Availability"
        UNAVAILABLE = "UNAVAILABLE", "Not Available"

    class ExperienceLevel(models.TextChoices):
        ENTRY = "ENTRY", "Entry Level (0–2 yrs)"
        INTERMEDIATE = "INTERMEDIATE", "Intermediate (2–5 yrs)"
        EXPERT = "EXPERT", "Expert (5+ yrs)"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="freelancer_profile",
    )
    profile_photo = models.ImageField(
        upload_to="freelancers/avatars/",
        null=True,
        blank=True,
        validators=[validate_image_file],
    )
    professional_title = models.CharField(
        max_length=150,
        blank=True,
        help_text="e.g., Full-Stack Python & Django Developer",
    )
    bio = models.TextField(blank=True)
    skills = models.ManyToManyField(
        Skill,
        through="FreelancerSkill",
        related_name="freelancers",
        blank=True,
    )
    experience_level = models.CharField(
        max_length=20,
        choices=ExperienceLevel.choices,
        default=ExperienceLevel.INTERMEDIATE,
        db_index=True,
    )
    years_of_experience = models.PositiveSmallIntegerField(default=0)
    experience_summary = models.TextField(blank=True)
    education = models.TextField(blank=True)
    hourly_rate = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=Decimal("25.00"),
        validators=[MinValueValidator(Decimal("1.00"))],
        db_index=True,
    )
    location = models.CharField(max_length=120, blank=True)
    languages = models.CharField(
        max_length=200,
        blank=True,
        default="English",
        help_text="Comma-separated languages (e.g., English, Spanish).",
    )
    website_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)
    github_url = models.URLField(blank=True)
    availability = models.CharField(
        max_length=20,
        choices=Availability.choices,
        default=Availability.AVAILABLE,
        db_index=True,
    )
    is_featured = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_featured", "-updated_at"]
        verbose_name = "Freelancer Profile"
        verbose_name_plural = "Freelancer Profiles"
        indexes = [
            models.Index(fields=["availability", "hourly_rate"]),
        ]

    @property
    def full_name(self):
        return self.user.display_name

    @property
    def average_rating(self):
        avg = self.user.reviews_received.aggregate(avg_rating=Avg("rating"))["avg_rating"]
        return round(avg, 1) if avg is not None else 0.0

    @property
    def review_count(self):
        return self.user.reviews_received.count()

    @property
    def completed_projects_count(self):
        return self.user.freelancer_contracts.filter(status="COMPLETED").count()

    def __str__(self):
        title = f" — {self.professional_title}" if self.professional_title else ""
        return f"{self.full_name}{title}"


class FreelancerSkill(models.Model):
    """Through model linking a freelancer profile to a skill with proficiency."""

    class Proficiency(models.TextChoices):
        BEGINNER = "BEGINNER", "Beginner"
        INTERMEDIATE = "INTERMEDIATE", "Intermediate"
        EXPERT = "EXPERT", "Expert"

    freelancer = models.ForeignKey(
        FreelancerProfile,
        on_delete=models.CASCADE,
        related_name="freelancer_skills",
    )
    skill = models.ForeignKey(
        Skill,
        on_delete=models.CASCADE,
        related_name="freelancer_skills",
    )
    proficiency = models.CharField(
        max_length=20,
        choices=Proficiency.choices,
        default=Proficiency.INTERMEDIATE,
    )
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Freelancer Skill"
        verbose_name_plural = "Freelancer Skills"
        constraints = [
            models.UniqueConstraint(
                fields=["freelancer", "skill"],
                name="unique_freelancer_skill",
            )
        ]

    def __str__(self):
        return f"{self.freelancer.full_name} — {self.skill.name} ({self.get_proficiency_display()})"


class Portfolio(models.Model):
    """Showcase project items on a freelancer's public profile."""

    freelancer = models.ForeignKey(
        FreelancerProfile,
        on_delete=models.CASCADE,
        related_name="portfolio_items",
    )
    title = models.CharField(max_length=150)
    description = models.TextField()
    image = models.ImageField(
        upload_to="freelancers/portfolio/",
        null=True,
        blank=True,
        validators=[validate_image_file],
    )
    project_url = models.URLField(blank=True)
    technologies = models.CharField(
        max_length=255,
        blank=True,
        help_text="Comma-separated tools/technologies used.",
    )
    completed_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-completed_date", "-created_at"]
        verbose_name = "Portfolio Item"
        verbose_name_plural = "Portfolio Items"

    def __str__(self):
        return f"{self.title} ({self.freelancer.full_name})"
