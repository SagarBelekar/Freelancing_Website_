"""URL routes for the custom FreelanceHub Admin Dashboard (mounted at /admin/)."""

from django.urls import path
from . import admin_views

app_name = "admin_panel"

urlpatterns = [
    path("", admin_views.dashboard_view, name="dashboard"),
    path("users/", admin_views.users_view, name="users"),
    path("users/<int:pk>/toggle-active/", admin_views.toggle_user_active_view, name="user_toggle"),
    path("projects/", admin_views.projects_view, name="projects"),
    path("projects/<int:pk>/action/", admin_views.project_action_view, name="project_action"),
    path("categories/", admin_views.categories_view, name="categories"),
    path("categories/<int:pk>/toggle/", admin_views.toggle_category_view, name="category_toggle"),
    path("contracts/", admin_views.contracts_view, name="contracts"),
    path("reviews/", admin_views.reviews_view, name="reviews"),
    path("reviews/<int:pk>/delete/", admin_views.delete_review_view, name="review_delete"),
    path("reports/", admin_views.reports_view, name="reports"),
    path("reports/<int:pk>/status/", admin_views.update_report_status_view, name="report_status"),
    path("contacts/<int:pk>/status/", admin_views.update_contact_status_view, name="contact_status"),
]
