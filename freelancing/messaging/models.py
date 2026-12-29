"""Private messaging models: Conversation and Message (HTTP + JS polling)."""

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from core.validators import validate_document_file


class Conversation(models.Model):
    """A private conversation thread between two users, optionally tied to a project."""

    participant_one = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="conversations_as_one",
    )
    participant_two = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="conversations_as_two",
    )
    project = models.ForeignKey(
        "projects.Project",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="conversations",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True, db_index=True)

    class Meta:
        ordering = ["-updated_at"]
        verbose_name = "Conversation"
        verbose_name_plural = "Conversations"
        constraints = [
            models.UniqueConstraint(
                fields=["participant_one", "participant_two", "project"],
                condition=models.Q(project__isnull=False),
                name="unique_conversation_with_project",
            ),
            models.UniqueConstraint(
                fields=["participant_one", "participant_two"],
                condition=models.Q(project__isnull=True),
                name="unique_direct_conversation",
            ),
        ]

    def clean(self):
        super().clean()
        if self.participant_one_id and self.participant_two_id:
            if self.participant_one_id == self.participant_two_id:
                raise ValidationError("A conversation requires two distinct users.")

    def save(self, *args, **kwargs):
        # Normalize participant ordering so (A, B) and (B, A) map to the same record.
        if self.participant_one_id and self.participant_two_id:
            if self.participant_one_id > self.participant_two_id:
                self.participant_one_id, self.participant_two_id = (
                    self.participant_two_id,
                    self.participant_one_id,
                )
        super().save(*args, **kwargs)

    def has_participant(self, user):
        return user.is_authenticated and user.pk in (
            self.participant_one_id,
            self.participant_two_id,
        )

    def get_other_participant(self, user):
        return self.participant_two if user.pk == self.participant_one_id else self.participant_one

    def unread_count_for(self, user):
        return self.messages.filter(is_read=False).exclude(sender=user).count()

    @property
    def last_message(self):
        return self.messages.order_by("-created_at").first()

    def __str__(self):
        project_suffix = f" [{self.project.title}]" if self.project else ""
        return f"{self.participant_one.username} <-> {self.participant_two.username}{project_suffix}"


class Message(models.Model):
    """An individual message within a private conversation."""

    conversation = models.ForeignKey(
        Conversation,
        on_delete=models.CASCADE,
        related_name="messages",
    )
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="sent_messages",
    )
    body = models.TextField(max_length=4000)
    attachment = models.FileField(
        upload_to="messaging/attachments/",
        null=True,
        blank=True,
        validators=[validate_document_file],
    )
    is_read = models.BooleanField(default=False, db_index=True)
    read_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["created_at"]
        verbose_name = "Message"
        verbose_name_plural = "Messages"
        indexes = [
            models.Index(fields=["conversation", "created_at"]),
            models.Index(fields=["conversation", "is_read"]),
        ]

    def __str__(self):
        preview = self.body[:40] + ("..." if len(self.body) > 40 else "")
        return f"{self.sender.username}: {preview}"
