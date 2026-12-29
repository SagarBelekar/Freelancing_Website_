from django.urls import path
from . import views

app_name = "projects"

urlpatterns = [
    path("", views.project_list_view, name="list"),
    path("my-projects/", views.my_projects_view, name="my_projects"),
    path("create/", views.project_create_view, name="create"),
    path("<slug:slug>/", views.project_detail_view, name="detail"),
    path("<slug:slug>/edit/", views.project_edit_view, name="edit"),
    path("<slug:slug>/delete/", views.project_delete_view, name="delete"),
    path("<slug:slug>/status/<str:action>/", views.project_status_action_view, name="status_action"),
    path("<slug:slug>/attachments/upload/", views.attachment_upload_view, name="attachment_upload"),
    path(
        "<slug:slug>/attachments/<int:attachment_id>/delete/",
        views.attachment_delete_view,
        name="attachment_delete",
    ),
]
