"""Public marketplace views: Home, Categories, About, Contact, FAQ, Legal, Help."""

from django.contrib import messages
from django.db.models import Avg, Count, Q
from django.shortcuts import redirect, render
from accounts.models import User
from contracts.models import Contract
from freelancers.models import FreelancerProfile
from projects.models import Category, Project
from .forms import ContactForm


def home_view(request):
    """FreelanceHub homepage populated with real SQLite ORM data."""
    popular_categories = (
        Category.objects.filter(is_active=True)
        .annotate(open_projects=Count("projects", filter=Q(projects__status=Project.Status.OPEN)))
        .order_by("order", "-open_projects")[:8]
    )

    featured_projects = (
        Project.objects.select_related("client", "category")
        .prefetch_related("skills")
        .filter(status=Project.Status.OPEN)
        .order_by("-is_featured", "-created_at")[:6]
    )

    top_freelancers = (
        FreelancerProfile.objects.select_related("user")
        .prefetch_related("skills")
        .filter(user__is_active=True)
        .annotate(
            avg_rating=Avg("user__reviews_received__rating"),
            review_total=Count("user__reviews_received", distinct=True),
        )
        .order_by("-is_featured", "-avg_rating")[:6]
    )

    stats = {
        "total_projects": Project.objects.exclude(status=Project.Status.DRAFT).count(),
        "total_freelancers": User.objects.filter(role=User.Role.FREELANCER, is_active=True).count(),
        "total_clients": User.objects.filter(role=User.Role.CLIENT, is_active=True).count(),
        "completed_contracts": Contract.objects.filter(status=Contract.Status.COMPLETED).count(),
    }

    context = {
        "popular_categories": popular_categories,
        "featured_projects": featured_projects,
        "top_freelancers": top_freelancers,
        "stats": stats,
    }
    return render(request, "home.html", context)


def categories_view(request):
    categories = (
        Category.objects.filter(is_active=True)
        .annotate(open_projects=Count("projects", filter=Q(projects__status=Project.Status.OPEN)))
        .order_by("order", "name")
    )
    return render(request, "core/categories.html", {"categories": categories})


def about_view(request):
    return render(request, "core/about.html")


def contact_view(request):
    if request.method == "POST":
        form = ContactForm(request.POST)
        if form.is_valid():
            msg = form.save(commit=False)
            if request.user.is_authenticated:
                msg.user = request.user
            msg.save()
            messages.success(
                request,
                "Thank you for reaching out! Your message has been saved and our team will respond shortly.",
            )
            return redirect("core:contact")
        messages.error(request, "Please check the fields below and try again.")
    else:
        initial = {}
        if request.user.is_authenticated:
            initial = {"name": request.user.display_name, "email": request.user.email}
        form = ContactForm(initial=initial)

    return render(request, "core/contact.html", {"form": form})


def faq_view(request):
    return render(request, "core/faq.html")


def privacy_view(request):
    return render(request, "core/privacy.html")


def terms_view(request):
    return render(request, "core/terms.html")


def help_support_view(request):
    return render(request, "core/help.html")
