"""Contract workflow views: list, detail, work submission, revision requests, approval/completion, and cancellation."""

from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.core.paginator import Paginator
from django.db import transaction
from django.db.models import Count, Q, Sum
from django.http import Http404
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils import timezone
from notifications.models import Notification
from projects.models import Project
from .forms import RevisionRequestForm, WorkSubmissionForm
from .models import Contract, RevisionRequest, WorkSubmission


def _notify(recipient, actor, notification_type, title, message, link_url=""):
    if recipient and recipient != actor:
        Notification.objects.create(
            recipient=recipient,
            actor=actor,
            notification_type=notification_type,
            title=title,
            message=message,
            link_url=link_url,
        )


@login_required
def contract_list_view(request):
    """List contracts for the logged-in Client or Freelancer with status filter and totals."""
    status_filter = request.GET.get("status", "").strip().upper()

    if request.user.is_client:
        base_qs = Contract.objects.filter(client=request.user)
        role_label = "Client"
    elif request.user.is_freelancer:
        base_qs = Contract.objects.filter(freelancer=request.user)
        role_label = "Freelancer"
    else:
        base_qs = Contract.objects.all() if request.user.is_platform_admin else Contract.objects.none()
        role_label = "Administrator"

    qs = base_qs.select_related("project", "project__category", "client", "freelancer").order_by(
        "-created_at"
    )

    valid_statuses = {c[0] for c in Contract.Status.choices}
    if status_filter in valid_statuses:
        qs = qs.filter(status=status_filter)
    else:
        status_filter = ""

    paginator = Paginator(qs, 10)
    page_obj = paginator.get_page(request.GET.get("page"))

    counts = base_qs.aggregate(
        all=Count("id"),
        active=Count("id", filter=Q(status=Contract.Status.ACTIVE)),
        completed=Count("id", filter=Q(status=Contract.Status.COMPLETED)),
        cancelled=Count("id", filter=Q(status=Contract.Status.CANCELLED)),
        completed_total=Sum("contract_amount", filter=Q(status=Contract.Status.COMPLETED)),
    )

    return render(
        request,
        "contracts/contract_list.html",
        {
            "page_obj": page_obj,
            "contracts": page_obj.object_list,
            "status_filter": status_filter,
            "counts": counts,
            "role_label": role_label,
        },
    )


@login_required
def contract_detail_view(request, pk):
    """Contract workspace showing deliverables, revision requests, and role-appropriate actions."""
    contract = get_object_or_404(
        Contract.objects.select_related(
            "project", "project__category", "client", "freelancer", "accepted_proposal"
        ),
        pk=pk,
    )

    is_client = request.user.pk == contract.client_id
    is_freelancer = request.user.pk == contract.freelancer_id
    is_admin = request.user.is_platform_admin

    if not (is_client or is_freelancer or is_admin):
        raise Http404("Contract not found.")

    submissions = contract.submissions.select_related("submitted_by").prefetch_related(
        "revision_requests__requested_by"
    )
    latest_submission = submissions.first()

    submission_form = (
        WorkSubmissionForm()
        if (is_freelancer and contract.status == Contract.Status.ACTIVE)
        else None
    )
    revision_form = (
        RevisionRequestForm()
        if (
            is_client
            and contract.status == Contract.Status.ACTIVE
            and latest_submission
            and latest_submission.status == WorkSubmission.Status.SUBMITTED
        )
        else None
    )

    # Check if user has already reviewed this contract
    user_review = contract.reviews.filter(reviewer=request.user).first()
    other_review = contract.reviews.exclude(reviewer=request.user).first()

    return render(
        request,
        "contracts/contract_detail.html",
        {
            "contract": contract,
            "project": contract.project,
            "submissions": submissions,
            "latest_submission": latest_submission,
            "is_client": is_client,
            "is_freelancer": is_freelancer,
            "submission_form": submission_form,
            "revision_form": revision_form,
            "user_review": user_review,
            "other_review": other_review,
        },
    )


@login_required
def submit_work_view(request, pk):
    """Allow the hired freelancer to submit or resubmit a deliverable version (POST only)."""
    contract = get_object_or_404(
        Contract.objects.select_related("project", "client"),
        pk=pk,
        freelancer=request.user,
    )

    if request.method != "POST":
        return redirect("contracts:detail", pk=contract.pk)

    if contract.status != Contract.Status.ACTIVE:
        messages.warning(request, "Work can only be submitted on active contracts.")
        return redirect("contracts:detail", pk=contract.pk)

    form = WorkSubmissionForm(request.POST, request.FILES)
    if form.is_valid():
        with transaction.atomic():
            submission = form.save(commit=False)
            submission.contract = contract
            submission.submitted_by = request.user
            last = (
                WorkSubmission.objects.filter(contract=contract)
                .order_by("-version")
                .first()
            )
            submission.version = (last.version + 1) if last else 1
            submission.status = WorkSubmission.Status.SUBMITTED
            submission.save()

            # Resolve open revision requests from previous versions
            RevisionRequest.objects.filter(
                submission__contract=contract, is_resolved=False
            ).update(is_resolved=True, resolved_at=timezone.now())

            _notify(
                recipient=contract.client,
                actor=request.user,
                notification_type=Notification.NotificationType.WORK_SUBMITTED,
                title=f"Work submitted (v{submission.version}) on '{contract.project.title}'",
                message=f"{request.user.display_name} submitted '{submission.title}' for your review.",
                link_url=reverse("contracts:detail", args=[contract.pk]),
            )

        messages.success(
            request,
            f"Deliverable v{submission.version} submitted successfully! The client has been notified.",
        )
    else:
        for field_errs in form.errors.values():
            messages.error(request, field_errs[0])

    return redirect("contracts:detail", pk=contract.pk)


@login_required
def request_revision_view(request, submission_id):
    """Allow the owning client to request revisions on a pending submission (POST only)."""
    submission = get_object_or_404(
        WorkSubmission.objects.select_related("contract", "contract__project", "contract__freelancer"),
        pk=submission_id,
        contract__client=request.user,
    )
    contract = submission.contract

    if request.method != "POST":
        return redirect("contracts:detail", pk=contract.pk)

    if contract.status != Contract.Status.ACTIVE:
        messages.warning(request, "Revisions can only be requested on active contracts.")
        return redirect("contracts:detail", pk=contract.pk)

    if submission.status != WorkSubmission.Status.SUBMITTED:
        messages.warning(request, "This submission is not currently awaiting review.")
        return redirect("contracts:detail", pk=contract.pk)

    form = RevisionRequestForm(request.POST)
    if form.is_valid():
        with transaction.atomic():
            rev = form.save(commit=False)
            rev.submission = submission
            rev.requested_by = request.user
            rev.save()

            submission.status = WorkSubmission.Status.REVISION_REQUESTED
            submission.reviewed_at = timezone.now()
            submission.save(update_fields=["status", "reviewed_at"])

            _notify(
                recipient=contract.freelancer,
                actor=request.user,
                notification_type=Notification.NotificationType.REVISION_REQUESTED,
                title=f"Revision requested on '{contract.project.title}'",
                message=f"{request.user.display_name} requested changes on v{submission.version}.",
                link_url=reverse("contracts:detail", args=[contract.pk]),
            )

        messages.info(
            request,
            f"Revision request sent to {contract.freelancer.display_name}.",
        )
    else:
        messages.error(request, form.errors.get("feedback", ["Invalid revision feedback."])[0])

    return redirect("contracts:detail", pk=contract.pk)


@login_required
def approve_work_view(request, submission_id):
    """Atomically approve a deliverable, complete the contract, and complete the project."""
    if request.method != "POST":
        return redirect("contracts:list")

    with transaction.atomic():
        submission = get_object_or_404(
            WorkSubmission.objects.select_for_update().select_related(
                "contract", "contract__project", "contract__freelancer"
            ),
            pk=submission_id,
            contract__client=request.user,
        )
        contract = submission.contract
        project = contract.project

        if contract.status != Contract.Status.ACTIVE:
            messages.warning(request, "This contract is no longer active.")
            return redirect("contracts:detail", pk=contract.pk)

        now = timezone.now()
        submission.status = WorkSubmission.Status.APPROVED
        submission.reviewed_at = now
        submission.save(update_fields=["status", "reviewed_at"])

        RevisionRequest.objects.filter(
            submission__contract=contract, is_resolved=False
        ).update(is_resolved=True, resolved_at=now)

        contract.status = Contract.Status.COMPLETED
        contract.completed_at = now
        contract.save(update_fields=["status", "completed_at", "updated_at"])

        project.status = Project.Status.COMPLETED
        project.save(update_fields=["status", "updated_at"])

        _notify(
            recipient=contract.freelancer,
            actor=request.user,
            notification_type=Notification.NotificationType.WORK_APPROVED,
            title=f"Work approved on '{project.title}'!",
            message=f"{request.user.display_name} approved deliverable v{submission.version}.",
            link_url=reverse("contracts:detail", args=[contract.pk]),
        )
        _notify(
            recipient=contract.freelancer,
            actor=request.user,
            notification_type=Notification.NotificationType.CONTRACT_COMPLETED,
            title=f"Contract #{contract.pk} completed!",
            message=f"You earned ${contract.contract_amount:,.2f}. You can now leave a review for the client.",
            link_url=reverse("contracts:detail", args=[contract.pk]),
        )

    messages.success(
        request,
        f"Work approved! Contract #{contract.pk} and project '{project.title}' are now Completed.",
    )
    return redirect("contracts:detail", pk=contract.pk)


@login_required
def cancel_contract_view(request, pk):
    """Cancel an active contract (client or freelancer participant, POST only)."""
    contract = get_object_or_404(
        Contract.objects.select_related("project", "client", "freelancer"),
        pk=pk,
    )
    if request.user.pk not in (contract.client_id, contract.freelancer_id) and not request.user.is_platform_admin:
        raise Http404("Contract not found.")

    if request.method == "POST":
        if contract.status != Contract.Status.ACTIVE:
            messages.warning(request, "Only active contracts can be cancelled.")
        else:
            with transaction.atomic():
                contract.status = Contract.Status.CANCELLED
                contract.save(update_fields=["status", "updated_at"])
                contract.project.status = Project.Status.CANCELLED
                contract.project.save(update_fields=["status", "updated_at"])
                other = contract.freelancer if request.user.pk == contract.client_id else contract.client
                _notify(
                    recipient=other,
                    actor=request.user,
                    notification_type=Notification.NotificationType.SYSTEM,
                    title=f"Contract #{contract.pk} cancelled",
                    message=f"{request.user.display_name} cancelled the contract for '{contract.project.title}'.",
                    link_url=reverse("contracts:detail", args=[contract.pk]),
                )
            messages.warning(request, f"Contract #{contract.pk} has been cancelled.")

    return redirect("contracts:detail", pk=contract.pk)
