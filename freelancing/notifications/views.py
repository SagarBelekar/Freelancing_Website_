"""Notification center views and unread badge JSON endpoint."""

from django.conf import settings
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.core.paginator import Paginator
from django.db.models import Q
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.http import require_POST
from messaging.models import Message
from .models import Notification


@login_required
def notification_list_view(request):
    """List the user's notifications with All / Unread filter and pagination."""
    filter_type = request.GET.get("filter", "all").strip().lower()
    qs = Notification.objects.filter(recipient=request.user).select_related("actor")
    unread_total = qs.filter(is_read=False).count()

    if filter_type == "unread":
        qs = qs.filter(is_read=False)

    paginator = Paginator(qs, getattr(settings, "NOTIFICATIONS_PER_PAGE", 20))
    page_obj = paginator.get_page(request.GET.get("page"))

    return render(
        request,
        "notifications/notification_list.html",
        {
            "page_obj": page_obj,
            "notifications": page_obj.object_list,
            "filter_type": filter_type,
            "unread_total": unread_total,
        },
    )


@login_required
@require_POST
def mark_read_view(request, pk):
    """Mark a single notification as read and optionally redirect to its safe target URL."""
    notif = get_object_or_404(Notification, pk=pk, recipient=request.user)
    if not notif.is_read:
        notif.is_read = True
        notif.save(update_fields=["is_read"])

    target = request.POST.get("next", "") or notif.link_url
    if target and url_has_allowed_host_and_scheme(
        url=target, allowed_hosts={request.get_host()}, require_https=request.is_secure()
    ):
        return redirect(target)
    return redirect("notifications:list")


@login_required
@require_POST
def mark_all_read_view(request):
    """Mark all unread notifications for the current user as read."""
    updated = Notification.objects.filter(recipient=request.user, is_read=False).update(
        is_read=True
    )
    if updated:
        messages.success(request, f"Marked {updated} notification(s) as read.")
    else:
        messages.info(request, "All notifications are already read.")
    return redirect("notifications:list")


@login_required
def unread_count_api_view(request):
    """Lightweight JSON polling endpoint for navbar unread badges."""
    unread_notifications = Notification.objects.filter(
        recipient=request.user, is_read=False
    ).count()
    unread_messages = (
        Message.objects.filter(
            Q(conversation__participant_one=request.user)
            | Q(conversation__participant_two=request.user),
            is_read=False,
        )
        .exclude(sender=request.user)
        .count()
    )
    return JsonResponse(
        {
            "unread_notifications": unread_notifications,
            "unread_messages": unread_messages,
        }
    )
