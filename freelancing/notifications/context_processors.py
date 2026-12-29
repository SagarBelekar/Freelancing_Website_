"""Context processor exposing unread notification & message counts to templates."""

from django.db.models import Q
from messaging.models import Message
from notifications.models import Notification


def unread_counts(request):
    if not getattr(request, "user", None) or not request.user.is_authenticated:
        return {
            "unread_notifications_count": 0,
            "unread_messages_count": 0,
        }

    notif_count = Notification.objects.filter(
        recipient=request.user, is_read=False
    ).count()
    msg_count = (
        Message.objects.filter(
            Q(conversation__participant_one=request.user)
            | Q(conversation__participant_two=request.user),
            is_read=False,
        )
        .exclude(sender=request.user)
        .count()
    )
    return {
        "unread_notifications_count": notif_count,
        "unread_messages_count": msg_count,
    }
