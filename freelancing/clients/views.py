"""Views for Client dashboard and company profile management."""

from django.contrib import messages
from django.db.models import Sum
from django.shortcuts import redirect, render
from accounts.decorators import client_required
from accounts.forms import UserUpdateForm
from contracts.models import Contract
from projects.models import Project
from proposals.models import Proposal
from .forms import ClientProfileForm
from .models import ClientProfile


@client_required
def client_dashboard_view(request):
    """Private Client dashboard with project, proposal, contract, and spend stats."""
    profile, _ = ClientProfile.objects.get_or_create(user=request.user)
    projects_qs = Project.objects.filter(client=request.user)
    contracts_qs = Contract.objects.filter(client=request.user).select_related("project", "freelancer")
    pending_proposals = Proposal.objects.filter(
        project__client=request.user, status=Proposal.Status.PENDING
    ).select_related("project", "freelancer")

    total_spending = (
        contracts_qs.filter(status=Contract.Status.COMPLETED).aggregate(total=Sum("contract_amount"))["total"]
        or 0
    )

    context = {
        "profile": profile,
        "total_projects": projects_qs.count(),
        "open_projects": projects_qs.filter(status=Project.Status.OPEN).count(),
        "active_contracts": contracts_qs.filter(status=Contract.Status.ACTIVE).count(),
        "completed_projects": projects_qs.filter(status=Project.Status.COMPLETED).count(),
        "total_spending": total_spending,
        "pending_proposals_count": pending_proposals.count(),
        "recent_projects": projects_qs[:5],
        "recent_proposals": pending_proposals[:5],
    }
    return render(request, "clients/dashboard.html", context)


@client_required
def client_profile_edit_view(request):
    profile, _ = ClientProfile.objects.get_or_create(user=request.user)
    if request.method == "POST":
        user_form = UserUpdateForm(request.POST, instance=request.user)
        profile_form = ClientProfileForm(request.POST, request.FILES, instance=profile)
        if user_form.is_valid() and profile_form.is_valid():
            user_form.save()
            profile_form.save()
            messages.success(request, "Your company profile has been updated.")
            return redirect("clients:profile_edit")
        messages.error(request, "Please correct the errors highlighted below.")
    else:
        user_form = UserUpdateForm(instance=request.user)
        profile_form = ClientProfileForm(instance=profile)

    return render(
        request,
        "clients/profile_edit.html",
        {"profile": profile, "user_form": user_form, "profile_form": profile_form},
    )
