from django.urls import path
from . import views

app_name = "freelancers"

urlpatterns = [
    path("", views.freelancer_list_view, name="list"),
    path("dashboard/", views.freelancer_dashboard_view, name="dashboard"),
    path("profile/edit/", views.freelancer_profile_edit_view, name="profile_edit"),
    path("skills/<int:skill_id>/remove/", views.remove_skill_view, name="remove_skill"),
    path("portfolio/", views.portfolio_manage_view, name="portfolio_manage"),
    path("portfolio/<int:item_id>/delete/", views.portfolio_delete_view, name="portfolio_delete"),
    path("<str:username>/", views.freelancer_detail_view, name="detail"),
]
