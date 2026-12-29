from django.urls import path
from . import views

app_name = "clients"

urlpatterns = [
    path("dashboard/", views.client_dashboard_view, name="dashboard"),
    path("profile/edit/", views.client_profile_edit_view, name="profile_edit"),
]
