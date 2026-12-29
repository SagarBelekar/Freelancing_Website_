"""Forms for FreelanceHub reviews and ratings."""

from django import forms
from .models import Review

RATING_CHOICES = [
    (5, "5 — Outstanding"),
    (4, "4 — Very Good"),
    (3, "3 — Good"),
    (2, "2 — Fair"),
    (1, "1 — Poor"),
]


class ReviewForm(forms.ModelForm):
    """Mutual 1–5 star review form for completed contracts."""

    rating = forms.TypedChoiceField(
        choices=RATING_CHOICES,
        coerce=int,
        widget=forms.Select(attrs={"class": "form-select"}),
    )

    class Meta:
        model = Review
        fields = ["rating", "comment"]
        widgets = {
            "comment": forms.Textarea(
                attrs={
                    "class": "form-control",
                    "rows": 4,
                    "placeholder": "Share honest feedback about communication, quality, and timeliness...",
                    "maxlength": 2000,
                }
            ),
        }
