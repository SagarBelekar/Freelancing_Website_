from django.urls import path
from . import views

app_name = "proposals"

urlpatterns = [
    path("my-proposals/", views.my_proposals_view, name="my_proposals"),
    path("submit/<slug:project_slug>/", views.proposal_submit_view, name="submit"),
    path("project/<slug:project_slug>/", views.project_proposals_view, name="project_proposals"),
    path("<int:pk>/", views.proposal_detail_view, name="detail"),
    path("<int:pk>/edit/", views.proposal_edit_view, name="edit"),
    path("<int:pk>/withdraw/", views.proposal_withdraw_view, name="withdraw"),
    path("<int:pk>/accept/", views.proposal_accept_view, name="accept"),
    path("<int:pk>/reject/", views.proposal_reject_view, name="reject"),
]
