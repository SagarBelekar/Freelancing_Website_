"""Private messaging views with HTTP + Vanilla JS polling support."""

from django.contrib import messages
from django.contrib.auth import get_user_model
from django.contrib.auth.decorators import login_required
from django.db.models import Q
from django.http import Http404, JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils import timezone
from django.views.decorators.http import require_POST
from notifications.models import Notification
from projects.models import Project
from .forms import MessageForm
from .models import Conversation, Message

User = get_user_model()


def _get_or_create_conversation(user_a, user_b, project=None):
    """Return a normalized Conversation between two distinct users."""
    p1, p2 = (user_a, user_b) if user_a.pk < user_b.pk else (user_b, user_a)
    conv, _ = Conversation.objects.get_or_create(
        participant_one=p1,
        participant_two=p2,
        project=project,
    )
    return conv


def _notify_new_message(conversation, sender, body):
    recipient = conversation.get_other_participant(sender)
    preview = body.strip()[:120] + ("..." if len(body.strip()) > 120 else "")
    Notification.objects.create(
        recipient=recipient,
        actor=sender,
        notification_type=Notification.NotificationType.NEW_MESSAGE,
        title=f"New message from {sender.display_name}",
        message=preview,
        link_url=reverse("messaging:detail", args=[conversation.pk]),
    )


def _serialize_message(msg, current_user):
    return {
        "id": msg.pk,
        "sender_name": msg.sender.display_name,
        "sender_username": msg.sender.username,
        "body": msg.body,
        "attachment_url": msg.attachment.url if msg.attachment else "",
        "attachment_name": msg.attachment.name.split("/")[-1] if msg.attachment else "",
        "is_mine": msg.sender_id == current_user.pk,
        "created_at": timezone.localtime(msg.created_at).strftime("%b %d, %Y %I:%M %p"),
    }


@login_required
def inbox_view(request):
    """Display all conversations belonging to the current user."""
    conversations = (
        Conversation.objects.filter(
            Q(participant_one=request.user) | Q(participant_two=request.user)
        )
        .select_related("participant_one", "participant_two", "project")
        .order_by("-updated_at")
    )

    items = []
    for conv in conversations:
        items.append(
            {
                "conversation": conv,
                "other": conv.get_other_participant(request.user),
                "last_message": conv.last_message,
                "unread_count": conv.unread_count_for(request.user),
            }
        )

    return render(
        request,
        "messaging/inbox.html",
        {"items": items},
    )


@login_required
def start_conversation_view(request, username):
    """Open or create a conversation with another user (optionally linked to a project)."""
    other = get_object_or_404(User, username=username, is_active=True)
    if other.pk == request.user.pk:
        messages.warning(request, "You cannot start a conversation with yourself.")
        return redirect("messaging:inbox")

    project = None
    project_slug = request.GET.get("project", "").strip()
    if project_slug:
        project = Project.objects.filter(slug=project_slug).first()

    conv = _get_or_create_conversation(request.user, other, project=project)
    return redirect("messaging:detail", pk=conv.pk)


@login_required
def conversation_detail_view(request, pk):
    """Private thread view with message submission and unread clearing."""
    conversation = get_object_or_404(
        Conversation.objects.select_related("participant_one", "participant_two", "project"),
        pk=pk,
    )
    if not conversation.has_participant(request.user):
        raise Http404("Conversation not found.")

    other = conversation.get_other_participant(request.user)

    # Mark incoming messages read on open
    conversation.messages.filter(is_read=False).exclude(sender=request.user).update(
        is_read=True, read_at=timezone.now()
    )

    if request.method == "POST":
        form = MessageForm(request.POST, request.FILES)
        if form.is_valid():
            msg = form.save(commit=False)
            msg.conversation = conversation
            msg.sender = request.user
            msg.save()
            conversation.save(update_fields=["updated_at"])
            _notify_new_message(conversation, request.user, msg.body)
            return redirect("messaging:detail", pk=conversation.pk)
    else:
        form = MessageForm()

    thread_messages = conversation.messages.select_related("sender").order_by("created_at")

    # Sidebar thread list for quick switching
    sidebar_convs = (
        Conversation.objects.filter(
            Q(participant_one=request.user) | Q(participant_two=request.user)
        )
        .select_related("participant_one", "participant_two", "project")
        .order_by("-updated_at")[:20]
    )
    sidebar_items = [
        {
            "conversation": c,
            "other": c.get_other_participant(request.user),
            "unread_count": c.unread_count_for(request.user),
        }
        for c in sidebar_convs
    ]

    last_msg_id = thread_messages.last().pk if thread_messages.exists() else 0

    return render(
        request,
        "messaging/conversation_detail.html",
        {
            "conversation": conversation,
            "other": other,
            "thread_messages": thread_messages,
            "form": form,
            "sidebar_items": sidebar_items,
            "last_msg_id": last_msg_id,
        },
    )


@login_required
def poll_messages_view(request, pk):
    """JSON polling endpoint returning messages created after `after` message ID."""
    conversation = get_object_or_404(Conversation, pk=pk)
    if not conversation.has_participant(request.user):
        return JsonResponse({"error": "Forbidden"}, status=403)

    try:
        after_id = int(request.GET.get("after", "0"))
    except ValueError:
        after_id = 0

    new_qs = (
        conversation.messages.filter(pk__gt=after_id)
        .select_related("sender")
        .order_by("created_at")
    )
    data = [_serialize_message(m, request.user) for m in new_qs]

    # Mark newly fetched incoming messages read
    conversation.messages.filter(pk__gt=after_id, is_read=False).exclude(
        sender=request.user
    ).update(is_read=True, read_at=timezone.now())

    return JsonResponse({"messages": data})


@login_required
@require_POST
def send_message_ajax_view(request, pk):
    """AJAX POST endpoint to send a message cleanly inside the polling thread UI."""
    conversation = get_object_or_404(Conversation, pk=pk)
    if not conversation.has_participant(request.user):
        return JsonResponse({"error": "Forbidden"}, status=403)

    form = MessageForm(request.POST, request.FILES)
    if not form.is_valid():
        return JsonResponse({"error": "Invalid message.", "details": form.errors}, status=400)

    msg = form.save(commit=False)
    msg.conversation = conversation
    msg.sender = request.user
    msg.save()
    conversation.save(update_fields=["updated_at"])
    _notify_new_message(conversation, request.user, msg.body)

    return JsonResponse({"message": _serialize_message(msg, request.user)}, status=201)
