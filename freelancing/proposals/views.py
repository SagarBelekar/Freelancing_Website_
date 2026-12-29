"""Proposal & Bidding views: submit, edit, withdraw, list, detail, review, accept (creates Contract), reject."""

from datetime import timedelta
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.core.paginator import Paginator
from django.db import transaction
from django.db.models import Avg, Count, Q
from django.http import Http404
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils import timezone
from accounts.decorators import client_required, freelancer_required
from contracts.models import Contract
from notifications.models import Notification
from projects.models import Project
from .forms import ProposalForm
from .models import Proposal


def _notify(recipient, actor, notification_type, title, message, link_url=""):
    """Helper to safely record an in-website notification."""
    if recipient and recipient != actor:
        Notification.objects.create(
            recipient=recipient,
            actor=actor,
            notification_type=notification_type,
            title=title,
            message=message,
            link_url=link_url,
        )


@freelancer_required
def proposal_submit_view(request, project_slug):
    """Allow an authenticated freelancer to submit a bid on an open project."""
    project = get_object_or_404(Project.objects.select_related("client", "category"), slug=project_slug)

    if project.client_id == request.user.pk:
        messages.error(request, "You cannot submit a proposal to your own project.")
        return redirect("projects:detail", slug=project.slug)

    if not project.is_accepting_proposals:
        messages.warning(request, "This project is no longer accepting proposals.")
        return redirect("projects:detail", slug=project.slug)

    existing = Proposal.objects.filter(project=project, freelancer=request.user).first()
    if existing:
        messages.info(request, "You have already submitted a proposal for this project.")
        return redirect("proposals:detail", pk=existing.pk)

    if request.method == "POST":
        form = ProposalForm(request.POST)
        if form.is_valid():
            proposal = form.save(commit=False)
            proposal.project = project
            proposal.freelancer = request.user
            proposal.full_clean()
            proposal.save()

            _notify(
                recipient=project.client,
                actor=request.user,
                notification_type=Notification.NotificationType.PROPOSAL_RECEIVED,
                title=f"New proposal on '{project.title}'",
                message=(
                    f"{request.user.display_name} submitted a bid of "
                    f"${proposal.proposed_budget:,.2f} ({proposal.estimated_delivery_days} days)."
                ),
                link_url=reverse("proposals:project_proposals", args=[project.slug]),
            )

            messages.success(request, "Your proposal has been submitted successfully!")
            return redirect("proposals:detail", pk=proposal.pk)
        messages.error(request, "Please correct the errors highlighted below.")
    else:
        form = ProposalForm(
            initial={"proposed_budget": project.min_budget}
        )

    return render(
        request,
        "proposals/proposal_form.html",
        {
            "form": form,
            "project": project,
            "mode": "create",
            "page_title": f"Submit Proposal: {project.title}",
        },
    )


@freelancer_required
def my_proposals_view(request):
    """Freelancer view of all submitted proposals with status tabs and counts."""
    status_filter = request.GET.get("status", "").strip().upper()
    qs = Proposal.objects.filter(freelancer=request.user).select_related(
        "project", "project__category", "project__client"
    )

    valid_statuses = {choice[0] for choice in Proposal.Status.choices}
    if status_filter in valid_statuses:
        qs = qs.filter(status=status_filter)
    else:
        status_filter = ""

    paginator = Paginator(qs, 10)
    page_obj = paginator.get_page(request.GET.get("page"))

    counts = Proposal.objects.filter(freelancer=request.user).aggregate(
        all=Count("id"),
        pending=Count("id", filter=Q(status=Proposal.Status.PENDING)),
        accepted=Count("id", filter=Q(status=Proposal.Status.ACCEPTED)),
        rejected=Count("id", filter=Q(status=Proposal.Status.REJECTED)),
        withdrawn=Count("id", filter=Q(status=Proposal.Status.WITHDRAWN)),
    )

    return render(
        request,
        "proposals/my_proposals.html",
        {
            "page_obj": page_obj,
            "proposals": page_obj.object_list,
            "status_filter": status_filter,
            "counts": counts,
        },
    )


@login_required
def proposal_detail_view(request, pk):
    """View a single proposal — restricted to the freelancer, project owner, or admin."""
    proposal = get_object_or_404(
        Proposal.objects.select_related(
            "project", "project__client", "project__category", "freelancer", "freelancer__freelancer_profile"
        ),
        pk=pk,
    )

    is_bidder = request.user.pk == proposal.freelancer_id
    is_project_owner = request.user.pk == proposal.project.client_id
    is_admin = request.user.is_platform_admin

    if not (is_bidder or is_project_owner or is_admin):
        raise Http404("Proposal not found.")

    contract = getattr(proposal, "contract", None)
    return render(
        request,
        "proposals/proposal_detail.html",
        {
            "proposal": proposal,
            "project": proposal.project,
            "is_bidder": is_bidder,
            "is_project_owner": is_project_owner,
            "contract": contract,
        },
    )


@freelancer_required
def proposal_edit_view(request, pk):
    """Allow a freelancer to edit their own proposal while it is still PENDING."""
    proposal = get_object_or_404(
        Proposal.objects.select_related("project"),
        pk=pk,
        freelancer=request.user,
    )

    if not proposal.can_edit:
        messages.warning(request, "Only pending proposals can be edited.")
        return redirect("proposals:detail", pk=proposal.pk)

    if request.method == "POST":
        form = ProposalForm(request.POST, instance=proposal)
        if form.is_valid():
            form.save()
            messages.success(request, "Your proposal has been updated.")
            return redirect("proposals:detail", pk=proposal.pk)
        messages.error(request, "Please correct the errors highlighted below.")
    else:
        form = ProposalForm(instance=proposal)

    return render(
        request,
        "proposals/proposal_form.html",
        {
            "form": form,
            "project": proposal.project,
            "proposal": proposal,
            "mode": "edit",
            "page_title": f"Edit Proposal: {proposal.project.title}",
        },
    )


@freelancer_required
def proposal_withdraw_view(request, pk):
    """Withdraw a pending proposal (POST only)."""
    proposal = get_object_or_404(Proposal, pk=pk, freelancer=request.user)
    if request.method == "POST":
        if not proposal.can_withdraw:
            messages.warning(request, "Only pending proposals can be withdrawn.")
        else:
            proposal.status = Proposal.Status.WITHDRAWN
            proposal.save(update_fields=["status", "updated_at"])
            messages.info(request, f"Proposal for '{proposal.project.title}' has been withdrawn.")
    return redirect("proposals:my_proposals")


@client_required
def project_proposals_view(request, project_slug):
    """Client review dashboard showing all proposals received for a specific project."""
    project = get_object_or_404(Project.objects.select_related("category"), slug=project_slug, client=request.user)
    status_filter = request.GET.get("status", "").strip().upper()

    qs = (
        Proposal.objects.filter(project=project)
        .exclude(status=Proposal.Status.WITHDRAWN)
        .select_related("freelancer", "freelancer__freelancer_profile")
        .annotate(
            freelancer_avg_rating=Avg("freelancer__reviews_received__rating"),
            freelancer_review_count=Count("freelancer__reviews_received", distinct=True),
        )
        .order_by("-created_at")
    )

    if status_filter in (
        Proposal.Status.PENDING,
        Proposal.Status.ACCEPTED,
        Proposal.Status.REJECTED,
    ):
        qs = qs.filter(status=status_filter)
    else:
        status_filter = ""

    return render(
        request,
        "proposals/project_proposals.html",
        {
            "project": project,
            "proposals": qs,
            "status_filter": status_filter,
        },
    )


@client_required
def proposal_accept_view(request, pk):
    """
    Atomically accept a proposal, reject competing pending bids,
    create a Contract, move the project to IN_PROGRESS, and send notifications.
    """
    if request.method != "POST":
        return redirect("proposals:detail", pk=pk)

    with transaction.atomic():
        proposal = get_object_or_404(
            Proposal.objects.select_for_update().select_related("project", "freelancer"),
            pk=pk,
            project__client=request.user,
        )
        project = proposal.project

        if proposal.status != Proposal.Status.PENDING:
            messages.warning(request, "Only pending proposals can be accepted.")
            return redirect("proposals:project_proposals", project_slug=project.slug)

        if project.status != Project.Status.OPEN:
            messages.warning(request, "This project is no longer open for hiring.")
            return redirect("proposals:project_proposals", project_slug=project.slug)

        # 1. Accept selected proposal
        proposal.status = Proposal.Status.ACCEPTED
        proposal.save(update_fields=["status", "updated_at"])

        # 2. Reject other pending proposals and notify those freelancers
        competing = list(
            Proposal.objects.select_related("freelancer")
            .filter(project=project, status=Proposal.Status.PENDING)
            .exclude(pk=proposal.pk)
        )
        Proposal.objects.filter(
            project=project, status=Proposal.Status.PENDING
        ).exclude(pk=proposal.pk).update(status=Proposal.Status.REJECTED)

        # 3. Move project to IN_PROGRESS
        project.status = Project.Status.IN_PROGRESS
        project.save(update_fields=["status", "updated_at"])

        # 4. Provision Contract
        expected_date = timezone.localdate() + timedelta(days=proposal.estimated_delivery_days)
        contract = Contract.objects.create(
            client=request.user,
            freelancer=proposal.freelancer,
            project=project,
            accepted_proposal=proposal,
            contract_amount=proposal.proposed_budget,
            expected_completion_date=expected_date,
            status=Contract.Status.ACTIVE,
        )

        # 5. Send notifications
        _notify(
            recipient=proposal.freelancer,
            actor=request.user,
            notification_type=Notification.NotificationType.PROPOSAL_ACCEPTED,
            title=f"Proposal accepted for '{project.title}'!",
            message=(
                f"{request.user.display_name} accepted your bid of "
                f"${proposal.proposed_budget:,.2f}. A new contract (#{contract.pk}) is now active."
            ),
            link_url=reverse("contracts:detail", args=[contract.pk]),
        )
        _notify(
            recipient=proposal.freelancer,
            actor=request.user,
            notification_type=Notification.NotificationType.CONTRACT_STARTED,
            title=f"Contract #{contract.pk} started",
            message=f"Expected completion date: {expected_date.strftime('%b %d, %Y')}.",
            link_url=reverse("contracts:detail", args=[contract.pk]),
        )
        for other in competing:
            _notify(
                recipient=other.freelancer,
                actor=request.user,
                notification_type=Notification.NotificationType.PROPOSAL_REJECTED,
                title=f"Update on '{project.title}'",
                message="The client has selected another freelancer for this project.",
                link_url=reverse("proposals:my_proposals"),
            )

    messages.success(
        request,
        f"Accepted {proposal.freelancer.display_name}'s proposal! Contract #{contract.pk} has been created and the project is now In Progress.",
    )
    return redirect("proposals:project_proposals", project_slug=project.slug)


@client_required
def proposal_reject_view(request, pk):
    """Reject a pending proposal on a client-owned project (POST only)."""
    if request.method != "POST":
        return redirect("proposals:detail", pk=pk)

    proposal = get_object_or_404(
        Proposal.objects.select_related("project", "freelancer"),
        pk=pk,
        project__client=request.user,
    )

    if proposal.status != Proposal.Status.PENDING:
        messages.warning(request, "Only pending proposals can be rejected.")
    else:
        proposal.status = Proposal.Status.REJECTED
        proposal.save(update_fields=["status", "updated_at"])
        _notify(
            recipient=proposal.freelancer,
            actor=request.user,
            notification_type=Notification.NotificationType.PROPOSAL_REJECTED,
            title=f"Proposal declined for '{proposal.project.title}'",
            message=f"{request.user.display_name} declined your proposal on this project.",
            link_url=reverse("proposals:my_proposals"),
        )
        messages.info(request, f"Declined proposal from {proposal.freelancer.display_name}.")

    return redirect("proposals:project_proposals", project_slug=proposal.project.slug)
