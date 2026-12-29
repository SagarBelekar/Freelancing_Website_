"""Forms for submitting and editing freelance proposals."""

from decimal import Decimal
from django import forms
from .models import Proposal


class ProposalForm(forms.ModelForm):
    """Bootstrap 5 styled bid/proposal form for freelancers."""

    class Meta:
        model = Proposal
        fields = ("proposed_budget", "estimated_delivery_days", "cover_letter")
        widgets = {
            "proposed_budget": forms.NumberInput(
                attrs={
                    "class": "form-control",
                    "step": "0.01",
                    "min": "1",
                    "placeholder": "Enter your bid amount ($)",
                }
            ),
            "estimated_delivery_days": forms.NumberInput(
                attrs={
                    "class": "form-control",
                    "min": "1",
                    "max": "365",
                    "placeholder": "e.g. 14",
                }
            ),
            "cover_letter": forms.Textarea(
                attrs={
                    "class": "form-control",
                    "rows": 7,
                    "placeholder": (
                        "Explain your relevant experience, approach to this project, "
                        "milestones, and why you are a great fit..."
                    ),
                }
            ),
        }

    def clean_proposed_budget(self):
        budget = self.cleaned_data.get("proposed_budget")
        if budget is None or budget < Decimal("1.00"):
            raise forms.ValidationError("Proposed budget must be at least $1.00.")
        return budget

    def clean_estimated_delivery_days(self):
        days = self.cleaned_data.get("estimated_delivery_days")
        if days is None or days < 1 or days > 365:
            raise forms.ValidationError("Estimated delivery time must be between 1 and 365 days.")
        return days

    def clean_cover_letter(self):
        letter = self.cleaned_data.get("cover_letter", "").strip()
        if len(letter) < 40:
            raise forms.ValidationError(
                "Please write a detailed cover letter of at least 40 characters."
            )
        return letter
