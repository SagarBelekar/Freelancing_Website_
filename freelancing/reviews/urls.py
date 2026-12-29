"""URL routes for reviews and ratings."""

from django.urls import path
from . import views

app_name = "reviews"

urlpatterns = [
    path("", views.my_reviews_view, name="list"),
    path("contract/<int:contract_id>/submit/", views.submit_review_view, name="submit"),
]
