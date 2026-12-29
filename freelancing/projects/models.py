"""Project management models: Category, Skill, Project, and ProjectAttachment."""

import os
from decimal import Decimal
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models
from django.utils.text import slugify
from core.validators import validate_document_file


class Category(models.Model):
    """Marketplace project categories (e.g., Web Development, Graphic Design)."""

    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    description = models.TextField(blank=True)
    icon = models.CharField(
        max_length=60,
        default="bi-folder2-open",
        help_text="Bootstrap Icons class name (e.g., bi-code-slash).",
    )
    is_active = models.BooleanField(default=True, db_index=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order", "name"]
        verbose_name = "Category"
        verbose_name_plural = "Categories"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Skill(models.Model):
    """Normalized skill tags shared across projects and freelancer profiles."""

    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=100, unique=True, blank=True)
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="skills",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Skill"
        verbose_name_plural = "Skills"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Project(models.Model):
    """A freelance project posted by a client."""

    class ProjectType(models.TextChoices):
        FIXED = "FIXED", "Fixed Price"
        HOURLY = "HOURLY", "Hourly"

    class ExperienceLevel(models.TextChoices):
        ENTRY = "ENTRY", "Entry Level"
        INTERMEDIATE = "INTERMEDIATE", "Intermediate"
        EXPERT = "EXPERT", "Expert"

    class Status(models.TextChoices):
        DRAFT = "DRAFT", "Draft"
        OPEN = "OPEN", "Open"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"
        CLOSED = "CLOSED", "Closed"

    client = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="posted_projects",
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="projects",
    )
    skills = models.ManyToManyField(
        Skill,
        related_name="projects",
        blank=True,
    )
    title = models.CharField(max_length=180, db_index=True)
    slug = models.SlugField(max_length=210, unique=True, blank=True)
    description = models.TextField()
    min_budget = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("1.00"))],
    )
    max_budget = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("1.00"))],
    )
    project_type = models.CharField(
        max_length=15,
        choices=ProjectType.choices,
        default=ProjectType.FIXED,
        db_index=True,
    )
    experience_level = models.CharField(
        max_length=20,
        choices=ExperienceLevel.choices,
        default=ExperienceLevel.INTERMEDIATE,
        db_index=True,
    )
    delivery_deadline = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.OPEN,
        db_index=True,
    )
    is_featured = models.BooleanField(default=False, db_index=True)
    views_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Project"
        verbose_name_plural = "Projects"
        indexes = [
            models.Index(fields=["status", "created_at"]),
            models.Index(fields=["category", "status"]),
            models.Index(fields=["experience_level", "project_type"]),
            models.Index(fields=["is_featured", "status"]),
        ]

    def clean(self):
        super().clean()
        if self.min_budget is not None and self.max_budget is not None:
            if self.max_budget < self.min_budget:
                raise ValidationError(
                    {"max_budget": "Maximum budget must be greater than or equal to minimum budget."}
                )

    def _generate_unique_slug(self):
        base_slug = slugify(self.title)[:180] or "project"
        slug = base_slug
        counter = 1
        while Project.objects.filter(slug=slug).exclude(pk=self.pk).exists():
            slug = f"{base_slug}-{counter}"
            counter += 1
        return slug

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = self._generate_unique_slug()
        super().save(*args, **kwargs)

    @property
    def budget_display(self):
        if self.min_budget == self.max_budget:
            base = f"${self.min_budget:,.0f}"
        else:
            base = f"${self.min_budget:,.0f} – ${self.max_budget:,.0f}"
        return f"{base}/hr" if self.project_type == self.ProjectType.HOURLY else base

    @property
    def proposal_count(self):
        return self.proposals.exclude(status="WITHDRAWN").count()

    @property
    def is_accepting_proposals(self):
        return self.status == self.Status.OPEN

    def __str__(self):
        return f"{self.title} ({self.get_status_display()})"


def project_attachment_path(instance, filename):
    return f"projects/{instance.project_id}/{filename}"


class ProjectAttachment(models.Model):
    """Supporting files uploaded to a project brief."""

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="attachments",
    )
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="project_attachments",
    )
    file = models.FileField(
        upload_to=project_attachment_path,
        validators=[validate_document_file],
    )
    original_filename = models.CharField(max_length=255, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-uploaded_at"]
        verbose_name = "Project Attachment"
        verbose_name_plural = "Project Attachments"

    def save(self, *args, **kwargs):
        if self.file and not self.original_filename:
            self.original_filename = os.path.basename(self.file.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.original_filename or f"Attachment #{self.pk}"
