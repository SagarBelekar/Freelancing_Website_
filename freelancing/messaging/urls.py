"""URL routes for private messaging."""

from django.urls import path
from . import views

app_name = "messaging"

urlpatterns = [
    path("", views.inbox_view, name="inbox"),
    path("start/<str:username>/", views.start_conversation_view, name="start"),
    path("<int:pk>/", views.conversation_detail_view, name="detail"),
    path("<int:pk>/poll/", views.poll_messages_view, name="poll"),
    path("<int:pk>/send/", views.send_message_ajax_view, name="send_ajax"),
]
