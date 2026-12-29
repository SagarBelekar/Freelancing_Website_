"""Views for Freelancer dashboard, profile management, portfolio, and public directory."""

from django.conf import settings
from django.contrib import messages
from django.core.paginator import Paginator
from django.db.models import Avg, Count, Q, Sum
from django.shortcuts import get_object_or_404, redirect, render
from accounts.decorators import freelancer_required
from accounts.forms import UserUpdateForm
from contracts.models import Contract
from projects.models import Skill
from proposals.models import Proposal
from .forms import FreelancerProfileForm, FreelancerSkillForm, PortfolioForm
from .models import FreelancerProfile, FreelancerSkill, Portfolio


def freelancer_list_view(request):
    """Public searchable and filterable directory of freelancers."""
    qs = (
        FreelancerProfile.objects.select_related("user")
        .prefetch_related("skills")
        .filter(user__is_active=True)
        .annotate(
            avg_rating=Avg("user__reviews_received__rating"),
            total_reviews=Count("user__reviews_received", distinct=True),
        )
    )

    query = request.GET.get("q", "").strip()
    skill_slug = request.GET.get("skill", "").strip()
    experience = request.GET.get("experience", "").strip()
    max_rate = request.GET.get("max_rate", "").strip()
    min_rating = request.GET.get("min_rating", "").strip()

    if query:
        qs = qs.filter(
            Q(user__first_name__icontains=query)
            | Q(user__last_name__icontains=query)
            | Q(user__username__icontains=query)
            | Q(professional_title__icontains=query)
            | Q(bio__icontains=query)
            | Q(skills__name__icontains=query)
        ).distinct()

    if skill_slug:
        qs = qs.filter(skills__slug=skill_slug)
    if experience:
        qs = qs.filter(experience_level=experience)
    if max_rate:
        try:
            qs = qs.filter(hourly_rate__lte=float(max_rate))
        except ValueError:
            pass
    if min_rating:
        try:
            qs = qs.filter(avg_rating__gte=float(min_rating))
        except ValueError:
            pass

    paginator = Paginator(qs, getattr(settings, "FREELANCERS_PER_PAGE", 9))
    page_obj = paginator.get_page(request.GET.get("page"))

    context = {
        "page_obj": page_obj,
        "freelancers": page_obj.object_list,
        "skills": Skill.objects.all(),
        "experience_choices": FreelancerProfile.ExperienceLevel.choices,
        "filters": {
            "q": query,
            "skill": skill_slug,
            "experience": experience,
            "max_rate": max_rate,
            "min_rating": min_rating,
        },
    }
    return render(request, "freelancers/freelancer_list.html", context)


def freelancer_detail_view(request, username):
    """Public profile page for a freelancer."""
    profile = get_object_or_404(
        FreelancerProfile.objects.select_related("user").prefetch_related(
            "freelancer_skills__skill", "portfolio_items"
        ),
        user__username=username,
        user__is_active=True,
    )
    reviews = profile.user.reviews_received.select_related("reviewer", "contract__project")[:10]
    return render(
        request,
        "freelancers/freelancer_detail.html",
        {"profile": profile, "reviews": reviews},
    )


@freelancer_required
def freelancer_dashboard_view(request):
    """Private Freelancer dashboard with real-time ORM metrics."""
    profile, _ = FreelancerProfile.objects.get_or_create(user=request.user)
    proposals_qs = Proposal.objects.filter(freelancer=request.user).select_related("project")
    contracts_qs = Contract.objects.filter(freelancer=request.user).select_related("project", "client")

    total_earnings = (
        contracts_qs.filter(status=Contract.Status.COMPLETED).aggregate(total=Sum("contract_amount"))["total"]
        or 0
    )

    context = {
        "profile": profile,
        "total_proposals": proposals_qs.count(),
        "pending_proposals": proposals_qs.filter(status=Proposal.Status.PENDING).count(),
        "active_projects": contracts_qs.filter(status=Contract.Status.ACTIVE).count(),
        "completed_projects": contracts_qs.filter(status=Contract.Status.COMPLETED).count(),
        "total_earnings": total_earnings,
        "average_rating": profile.average_rating,
        "recent_proposals": proposals_qs[:5],
        "active_contracts": contracts_qs.filter(status=Contract.Status.ACTIVE)[:5],
    }
    return render(request, "freelancers/dashboard.html", context)


@freelancer_required
def freelancer_profile_edit_view(request):
    """Allow freelancers to edit user info, professional profile, and skills."""
    profile, _ = FreelancerProfile.objects.get_or_create(user=request.user)
    user_form = UserUpdateForm(instance=request.user)
    profile_form = FreelancerProfileForm(instance=profile)
    skill_form = FreelancerSkillForm()

    if request.method == "POST":
        action = request.POST.get("action", "profile")
        if action == "add_skill":
            skill_form = FreelancerSkillForm(request.POST)
            if skill_form.is_valid():
                skill = skill_form.cleaned_data["skill"]
                proficiency = skill_form.cleaned_data["proficiency"]
                _, created = FreelancerSkill.objects.update_or_create(
                    freelancer=profile,
                    skill=skill,
                    defaults={"proficiency": proficiency},
                )
                messages.success(
                    request,
                    f"Skill '{skill.name}' {'added' if created else 'updated'}.",
                )
                return redirect("freelancers:profile_edit")
        else:
            user_form = UserUpdateForm(request.POST, instance=request.user)
            profile_form = FreelancerProfileForm(request.POST, request.FILES, instance=profile)
            if user_form.is_valid() and profile_form.is_valid():
                user_form.save()
                profile_form.save()
                messages.success(request, "Your freelancer profile has been updated.")
                return redirect("freelancers:profile_edit")
            messages.error(request, "Please fix the errors highlighted below.")

    return render(
        request,
        "freelancers/profile_edit.html",
        {
            "profile": profile,
            "user_form": user_form,
            "profile_form": profile_form,
            "skill_form": skill_form,
            "freelancer_skills": profile.freelancer_skills.select_related("skill"),
        },
    )


@freelancer_required
def remove_skill_view(request, skill_id):
    if request.method == "POST":
        profile = get_object_or_404(FreelancerProfile, user=request.user)
        deleted, _ = FreelancerSkill.objects.filter(freelancer=profile, id=skill_id).delete()
        if deleted:
            messages.info(request, "Skill removed from your profile.")
    return redirect("freelancers:profile_edit")


@freelancer_required
def portfolio_manage_view(request):
    profile, _ = FreelancerProfile.objects.get_or_create(user=request.user)
    if request.method == "POST":
        form = PortfolioForm(request.POST, request.FILES)
        if form.is_valid():
            item = form.save(commit=False)
            item.freelancer = profile
            item.save()
            messages.success(request, "Portfolio project added successfully.")
            return redirect("freelancers:portfolio_manage")
        messages.error(request, "Could not add portfolio project. Check the fields below.")
    else:
        form = PortfolioForm()

    return render(
        request,
        "freelancers/portfolio_manage.html",
        {"form": form, "items": profile.portfolio_items.all()},
    )


@freelancer_required
def portfolio_delete_view(request, item_id):
    if request.method == "POST":
        profile = get_object_or_404(FreelancerProfile, user=request.user)
        item = get_object_or_404(Portfolio, pk=item_id, freelancer=profile)
        item.delete()
        messages.info(request, "Portfolio item deleted.")
    return redirect("freelancers:portfolio_manage")
