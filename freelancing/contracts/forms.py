"""Forms for submitting contract deliverables and requesting revisions."""

from django import forms
from core.validators import validate_document_file, validate_http_url
from .models import RevisionRequest, WorkSubmission


class WorkSubmissionForm(forms.ModelForm):
    """Form for freelancers to submit or resubmit completed work against an active contract."""

    attachment = forms.FileField(
        required=False,
        validators=[validate_document_file],
        widget=forms.ClearableFileInput(attrs={"class": "form-control"}),
        help_text="Optional deliverable file (ZIP, PDF, docs, images, design files; max 10 MB).",
    )

    class Meta:
        model = WorkSubmission
        fields = ("title", "description", "attachment", "external_link")
        widgets = {
            "title": forms.TextInput(
                attrs={
                    "class": "form-control",
                    "placeholder": "e.g., Final Django Marketplace Deliverable",
                }
            ),
            "description": forms.Textarea(
                attrs={
                    "class": "form-control",
                    "rows": 5,
                    "placeholder": "Summarize what was built, how to test/review it, and any changes made...",
                }
            ),
            "external_link": forms.URLInput(
                attrs={
                    "class": "form-control",
                    "placeholder": "https://github.com/... or https://staging-demo.com",
                }
            ),
        }

    def clean_title(self):
        title = self.cleaned_data.get("title", "").strip()
        if len(title) < 5:
            raise forms.ValidationError("Submission title must be at least 5 characters long.")
        return title

    def clean_description(self):
        desc = self.cleaned_data.get("description", "").strip()
        if len(desc) < 20:
            raise forms.ValidationError(
                "Please include a short delivery note (at least 20 characters)."
            )
        return desc

    def clean_external_link(self):
        link = (self.cleaned_data.get("external_link") or "").strip()
        if link:
            validate_http_url(link)
        return link


class RevisionRequestForm(forms.ModelForm):
    """Form for clients to request changes on a submitted deliverable."""

    class Meta:
        model = RevisionRequest
        fields = ("feedback",)
        widgets = {
            "feedback": forms.Textarea(
                attrs={
                    "class": "form-control",
                    "rows": 4,
                    "placeholder": "Clearly describe what needs to be adjusted or fixed before final approval...",
                }
            )
        }

    def clean_feedback(self):
        feedback = self.cleaned_data.get("feedback", "").strip()
        if len(feedback) < 15:
            raise forms.ValidationError(
                "Please provide clear revision feedback (at least 15 characters)."
            )
        return feedback
