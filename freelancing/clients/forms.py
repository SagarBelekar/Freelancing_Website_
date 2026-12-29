"""Forms for Client profile management."""

from django import forms
from .models import ClientProfile


class ClientProfileForm(forms.ModelForm):
    class Meta:
        model = ClientProfile
        fields = (
            "profile_photo",
            "company_name",
            "industry",
            "about_company",
            "location",
            "website",
            "contact_email",
            "contact_phone",
        )
        widgets = {
            "profile_photo": forms.ClearableFileInput(attrs={"class": "form-control"}),
            "company_name": forms.TextInput(
                attrs={"class": "form-control", "placeholder": "Your company or studio name"}
            ),
            "industry": forms.TextInput(attrs={"class": "form-control", "placeholder": "e.g., SaaS, E-Commerce, FinTech"}),
            "about_company": forms.Textarea(
                attrs={"class": "form-control", "rows": 4, "placeholder": "Describe what your organization builds..."}
            ),
            "location": forms.TextInput(attrs={"class": "form-control", "placeholder": "City, Country"}),
            "website": forms.URLInput(attrs={"class": "form-control", "placeholder": "https://company.com"}),
            "contact_email": forms.EmailInput(attrs={"class": "form-control", "placeholder": "hello@company.com"}),
            "contact_phone": forms.TextInput(attrs={"class": "form-control", "placeholder": "+1 (555) 123-4567"}),
        }
