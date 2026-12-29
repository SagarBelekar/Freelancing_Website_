"""Custom User model supporting Freelancer, Client, and Admin roles."""

from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator
from django.db import models

username_validator = RegexValidator(
    regex=r"^[a-zA-Z0-9_.-]{3,30}$",
    message=(
        "Username must be 3–30 characters long and contain only letters, "
        "numbers, underscores, dots, or hyphens."
    ),
)


class User(AbstractUser):
    """
    Custom user model for FreelanceHub.
    Enforces unique email addresses and role-based access control.
    """

    class Role(models.TextChoices):
        FREELANCER = "FREELANCER", "Freelancer"
        CLIENT = "CLIENT", "Client"
        ADMIN = "ADMIN", "Administrator"

    username = models.CharField(
        max_length=30,
        unique=True,
        validators=[username_validator],
        help_text="Required. 3–30 characters. Letters, digits, and _ . - only.",
        error_messages={"unique": "A user with that username already exists."},
    )
    email = models.EmailField(
        unique=True,
        error_messages={"unique": "An account with this email address already exists."},
        db_index=True,
    )
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.FREELANCER,
        db_index=True,
    )
    is_email_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    REQUIRED_FIELDS = ["email"]

    class Meta:
        ordering = ["-date_joined"]
        verbose_name = "User"
        verbose_name_plural = "Users"
        indexes = [
            models.Index(fields=["role", "is_active"]),
        ]

    @property
    def is_freelancer(self):
        return self.role == self.Role.FREELANCER

    @property
    def is_client(self):
        return self.role == self.Role.CLIENT

    @property
    def is_platform_admin(self):
        return self.is_superuser or self.is_staff or self.role == self.Role.ADMIN

    @property
    def display_name(self):
        full = self.get_full_name().strip()
        return full if full else self.username

    def clean(self):
        super().clean()
        if self.email:
            self.email = self.email.strip().lower()
        if self.username:
            self.username = self.username.strip()

    def save(self, *args, **kwargs):
        if self.email:
            self.email = self.email.strip().lower()
        if self.is_superuser:
            self.role = self.Role.ADMIN
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.display_name} ({self.get_role_display()})"
