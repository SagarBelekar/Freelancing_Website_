"""Forms for FreelanceHub private messaging."""

from django import forms
from .models import Message


class MessageForm(forms.ModelForm):
    """Form for sending a message with an optional document attachment."""

    class Meta:
        model = Message
        fields = ["body", "attachment"]
        widgets = {
            "body": forms.Textarea(
                attrs={
                    "class": "form-control",
                    "rows": 3,
                    "placeholder": "Write your message...",
                    "maxlength": 4000,
                }
            ),
            "attachment": forms.ClearableFileInput(
                attrs={"class": "form-control form-control-sm"}
            ),
        }
        help_texts = {
            "attachment": "Optional file attachment (PDF, DOCX, ZIP, PNG, JPG — max 10 MB).",
        }
