"""Forms for Freelancer profile editing, skills management, and portfolio items."""

from django import forms
from projects.models import Skill
from .models import FreelancerProfile, FreelancerSkill, Portfolio


class FreelancerProfileForm(forms.ModelForm):
    class Meta:
        model = FreelancerProfile
        fields = (
            "profile_photo",
            "professional_title",
            "bio",
            "experience_level",
            "years_of_experience",
            "experience_summary",
            "education",
            "hourly_rate",
            "location",
            "languages",
            "website_url",
            "linkedin_url",
            "github_url",
            "availability",
        )
        widgets = {
            "profile_photo": forms.ClearableFileInput(attrs={"class": "form-control"}),
            "professional_title": forms.TextInput(
                attrs={"class": "form-control", "placeholder": "e.g., Full-Stack Python & Django Developer"}
            ),
            "bio": forms.Textarea(
                attrs={"class": "form-control", "rows": 4, "placeholder": "Introduce your expertise and value..."}
            ),
            "experience_level": forms.Select(attrs={"class": "form-select"}),
            "years_of_experience": forms.NumberInput(attrs={"class": "form-control", "min": 0, "max": 60}),
            "experience_summary": forms.Textarea(
                attrs={"class": "form-control", "rows": 3, "placeholder": "Highlight key roles or projects..."}
            ),
            "education": forms.Textarea(
                attrs={"class": "form-control", "rows": 2, "placeholder": "Degrees, certifications, bootcamps..."}
            ),
            "hourly_rate": forms.NumberInput(attrs={"class": "form-control", "step": "0.01", "min": "1"}),
            "location": forms.TextInput(attrs={"class": "form-control", "placeholder": "City, Country"}),
            "languages": forms.TextInput(attrs={"class": "form-control", "placeholder": "English, Spanish"}),
            "website_url": forms.URLInput(attrs={"class": "form-control", "placeholder": "https://yourwebsite.com"}),
            "linkedin_url": forms.URLInput(attrs={"class": "form-control", "placeholder": "https://linkedin.com/in/..."}),
            "github_url": forms.URLInput(attrs={"class": "form-control", "placeholder": "https://github.com/..."}),
            "availability": forms.Select(attrs={"class": "form-select"}),
        }


class FreelancerSkillForm(forms.ModelForm):
    skill = forms.ModelChoiceField(
        queryset=Skill.objects.all(),
        widget=forms.Select(attrs={"class": "form-select"}),
    )

    class Meta:
        model = FreelancerSkill
        fields = ("skill", "proficiency")
        widgets = {
            "proficiency": forms.Select(attrs={"class": "form-select"}),
        }


class PortfolioForm(forms.ModelForm):
    class Meta:
        model = Portfolio
        fields = ("title", "description", "image", "project_url", "technologies", "completed_date")
        widgets = {
            "title": forms.TextInput(attrs={"class": "form-control", "placeholder": "Project title"}),
            "description": forms.Textarea(
                attrs={"class": "form-control", "rows": 4, "placeholder": "What you built and the outcome achieved..."}
            ),
            "image": forms.ClearableFileInput(attrs={"class": "form-control"}),
            "project_url": forms.URLInput(attrs={"class": "form-control", "placeholder": "https://..."}),
            "technologies": forms.TextInput(
                attrs={"class": "form-control", "placeholder": "Django, Bootstrap 5, SQLite3"}
            ),
            "completed_date": forms.DateInput(attrs={"class": "form-control", "type": "date"}),
        }
