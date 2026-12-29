"""Forms for creating/editing projects and uploading validated attachments."""

from django import forms
from django.utils import timezone
from core.validators import validate_document_file
from .models import Category, Project, ProjectAttachment, Skill


class ProjectForm(forms.ModelForm):
    """Bootstrap 5 styled form for Clients creating or editing a project."""

    STATUS_CHOICES = [
        (Project.Status.DRAFT, "Save as Draft"),
        (Project.Status.OPEN, "Publish Immediately (Open)"),
    ]

    skills = forms.ModelMultipleChoiceField(
        queryset=Skill.objects.all(),
        required=False,
        widget=forms.SelectMultiple(
            attrs={
                "class": "form-select",
                "size": "5",
            }
        ),
        help_text="Hold Ctrl (Windows) or Cmd (Mac) to select multiple required skills.",
    )
    status = forms.ChoiceField(
        choices=STATUS_CHOICES,
        initial=Project.Status.OPEN,
        widget=forms.Select(attrs={"class": "form-select"}),
        label="Visibility / Status",
    )

    class Meta:
        model = Project
        fields = (
            "title",
            "category",
            "description",
            "skills",
            "project_type",
            "experience_level",
            "min_budget",
            "max_budget",
            "delivery_deadline",
            "status",
        )
        widgets = {
            "title": forms.TextInput(
                attrs={
                    "class": "form-control",
                    "placeholder": "e.g., Build a Responsive Django E-Commerce Store",
                }
            ),
            "category": forms.Select(attrs={"class": "form-select"}),
            "description": forms.Textarea(
                attrs={
                    "class": "form-control",
                    "rows": 6,
                    "placeholder": "Describe project goals, deliverables, milestones, and expectations...",
                }
            ),
            "project_type": forms.Select(attrs={"class": "form-select"}),
            "experience_level": forms.Select(attrs={"class": "form-select"}),
            "min_budget": forms.NumberInput(
                attrs={"class": "form-control", "step": "0.01", "min": "1", "placeholder": "e.g. 500"}
            ),
            "max_budget": forms.NumberInput(
                attrs={"class": "form-control", "step": "0.01", "min": "1", "placeholder": "e.g. 1500"}
            ),
            "delivery_deadline": forms.DateInput(
                attrs={"class": "form-control", "type": "date"}
            ),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["category"].queryset = Category.objects.filter(is_active=True)
        # Allow keeping existing non-draft/open statuses when editing an already active/closed project
        if self.instance and self.instance.pk:
            current = self.instance.status
            if current not in (Project.Status.DRAFT, Project.Status.OPEN):
                self.fields["status"].choices = [
                    (current, self.instance.get_status_display()),
                    (Project.Status.OPEN, "Open"),
                    (Project.Status.CLOSED, "Closed"),
                    (Project.Status.CANCELLED, "Cancelled"),
                ]

    def clean_title(self):
        title = self.cleaned_data.get("title", "").strip()
        if len(title) < 5:
            raise forms.ValidationError("Project title must be at least 5 characters long.")
        return title

    def clean_description(self):
        description = self.cleaned_data.get("description", "").strip()
        if len(description) < 30:
            raise forms.ValidationError(
                "Please provide a more detailed project description (at least 30 characters)."
            )
        return description

    def clean_delivery_deadline(self):
        deadline = self.cleaned_data.get("delivery_deadline")
        if deadline and (not self.instance.pk) and deadline < timezone.localdate():
            raise forms.ValidationError("Delivery deadline cannot be in the past.")
        return deadline

    def clean(self):
        cleaned = super().clean()
        min_b = cleaned.get("min_budget")
        max_b = cleaned.get("max_budget")
        if min_b is not None and max_b is not None and max_b < min_b:
            self.add_error(
                "max_budget",
                "Maximum budget must be greater than or equal to minimum budget.",
            )
        return cleaned


class ProjectAttachmentForm(forms.ModelForm):
    """Single validated attachment upload form."""

    file = forms.FileField(
        validators=[validate_document_file],
        widget=forms.ClearableFileInput(attrs={"class": "form-control"}),
        help_text="Allowed: PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, TXT, CSV, ZIP, PNG, JPG, FIG, PSD (max 10 MB).",
    )

    class Meta:
        model = ProjectAttachment
        fields = ("file",)
