"""Custom FreelanceHub Administrator Dashboard views (mounted at /admin/)."""

from decimal import Decimal
from django.contrib import messages
from django.contrib.auth import get_user_model
from django.core.paginator import Paginator
from django.db.models import Avg, Count, Q, Sum
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils.text import slugify
from django.views.decorators.http import require_POST
from accounts.decorators import admin_required
from contracts.models import Contract
from core.models import ContactMessage, Report
from projects.models import Category, Project
from proposals.models import Proposal
from reviews.models import Review

User = get_user_model()


@admin_required
def dashboard_view(request):
    """Overview KPIs and recent activity across the FreelanceHub marketplace."""
    user_counts = User.objects.aggregate(
        total=Count("id"),
        freelancers=Count("id", filter=Q(role=User.Role.FREELANCER)),
        clients=Count("id", filter=Q(role=User.Role.CLIENT)),
        active=Count("id", filter=Q(is_active=True)),
    )
    project_counts = Project.objects.aggregate(
        total=Count("id"),
        open=Count("id", filter=Q(status=Project.Status.OPEN)),
        in_progress=Count("id", filter=Q(status=Project.Status.IN_PROGRESS)),
        completed=Count("id", filter=Q(status=Project.Status.COMPLETED)),
    )
    contract_counts = Contract.objects.aggregate(
        total=Count("id"),
        active=Count("id", filter=Q(status=Contract.Status.ACTIVE)),
        completed=Count("id", filter=Q(status=Contract.Status.COMPLETED)),
        volume=Sum("contract_amount", filter=Q(status=Contract.Status.COMPLETED)),
    )
    review_stats = Review.objects.aggregate(total=Count("id"), avg=Avg("rating"))

    context = {
        "user_counts": user_counts,
        "project_counts": project_counts,
        "proposal_count": Proposal.objects.count(),
        "contract_counts": contract_counts,
        "completed_volume": contract_counts["volume"] or Decimal("0.00"),
        "review_count": review_stats["total"] or 0,
        "avg_rating": round(review_stats["avg"], 1) if review_stats["avg"] else 0.0,
        "open_reports": Report.objects.filter(
            status__in=[Report.Status.OPEN, Report.Status.INVESTIGATING]
        ).count(),
        "new_contacts": ContactMessage.objects.filter(status=ContactMessage.Status.NEW).count(),
        "recent_users": User.objects.order_by("-date_joined")[:6],
        "recent_projects": Project.objects.select_related("client", "category").order_by(
            "-created_at"
        )[:6],
    }
    return render(request, "admin_panel/dashboard.html", context)


@admin_required
def users_view(request):
    """Search, filter, and activate/deactivate platform users."""
    q = request.GET.get("q", "").strip()
    role = request.GET.get("role", "").strip().upper()
    qs = User.objects.order_by("-date_joined")

    if q:
        qs = qs.filter(
            Q(username__icontains=q)
            | Q(email__icontains=q)
            | Q(first_name__icontains=q)
            | Q(last_name__icontains=q)
        )
    if role in {c[0] for c in User.Role.choices}:
        qs = qs.filter(role=role)
    else:
        role = ""

    page_obj = Paginator(qs, 20).get_page(request.GET.get("page"))
    return render(
        request,
        "admin_panel/users.html",
        {"page_obj": page_obj, "users": page_obj.object_list, "q": q, "role": role},
    )


@admin_required
@require_POST
def toggle_user_active_view(request, pk):
    """Activate or suspend a user account (self-suspension blocked)."""
    target = get_object_or_404(User, pk=pk)
    if target.pk == request.user.pk:
        messages.error(request, "You cannot deactivate your own administrator account.")
        return redirect("admin_panel:users")

    target.is_active = not target.is_active
    target.save(update_fields=["is_active"])
    state = "activated" if target.is_active else "suspended"
    messages.success(request, f"Account @{target.username} has been {state}.")
    return redirect("admin_panel:users")


@admin_required
def projects_view(request):
    """Browse, feature, close, reopen, or delete marketplace projects."""
    q = request.GET.get("q", "").strip()
    status = request.GET.get("status", "").strip().upper()
    qs = Project.objects.select_related("client", "category").order_by("-created_at")

    if q:
        qs = qs.filter(Q(title__icontains=q) | Q(client__username__icontains=q))
    if status in {c[0] for c in Project.Status.choices}:
        qs = qs.filter(status=status)
    else:
        status = ""

    page_obj = Paginator(qs, 20).get_page(request.GET.get("page"))
    return render(
        request,
        "admin_panel/projects.html",
        {"page_obj": page_obj, "projects": page_obj.object_list, "q": q, "status": status},
    )


@admin_required
@require_POST
def project_action_view(request, pk):
    """Moderate a project: feature/unfeature, close, reopen, or delete."""
    project = get_object_or_404(Project, pk=pk)
    action = request.POST.get("action", "").strip()

    if action == "toggle_featured":
        project.is_featured = not project.is_featured
        project.save(update_fields=["is_featured"])
        messages.success(request, f"Updated featured flag for '{project.title}'.")
    elif action == "close":
        project.status = Project.Status.CLOSED
        project.save(update_fields=["status"])
        messages.info(request, f"Closed project '{project.title}'.")
    elif action == "reopen":
        project.status = Project.Status.OPEN
        project.save(update_fields=["status"])
        messages.success(request, f"Reopened project '{project.title}'.")
    elif action == "delete":
        title = project.title
        project.delete()
        messages.warning(request, f"Deleted project '{title}'.")

    return redirect("admin_panel:projects")


@admin_required
def categories_view(request):
    """List and create marketplace project categories."""
    if request.method == "POST":
        name = request.POST.get("name", "").strip()
        description = request.POST.get("description", "").strip()
        icon = request.POST.get("icon", "bi-folder2-open").strip() or "bi-folder2-open"
        if not name:
            messages.error(request, "Category name is required.")
        else:
            slug = slugify(name)
            if Category.objects.filter(Q(name__iexact=name) | Q(slug=slug)).exists():
                messages.warning(request, f"Category '{name}' already exists.")
            else:
                Category.objects.create(
                    name=name,
                    slug=slug,
                    description=description,
                    icon=icon,
                )
                messages.success(request, f"Category '{name}' created.")
        return redirect("admin_panel:categories")

    categories = Category.objects.annotate(project_count=Count("projects")).order_by("name")
    return render(request, "admin_panel/categories.html", {"categories": categories})


@admin_required
@require_POST
def toggle_category_view(request, pk):
    cat = get_object_or_404(Category, pk=pk)
    cat.is_active = not cat.is_active
    cat.save(update_fields=["is_active"])
    messages.success(request, f"Category '{cat.name}' updated.")
    return redirect("admin_panel:categories")


@admin_required
def contracts_view(request):
    """Audit all platform contracts with status filtering."""
    status = request.GET.get("status", "").strip().upper()
    qs = Contract.objects.select_related("project", "client", "freelancer").order_by("-created_at")
    if status in {c[0] for c in Contract.Status.choices}:
        qs = qs.filter(status=status)
    else:
        status = ""

    page_obj = Paginator(qs, 20).get_page(request.GET.get("page"))
    return render(
        request,
        "admin_panel/contracts.html",
        {"page_obj": page_obj, "contracts": page_obj.object_list, "status": status},
    )


@admin_required
def reviews_view(request):
    """Moderate user reviews across completed contracts."""
    qs = Review.objects.select_related("reviewer", "reviewee", "contract__project").order_by(
        "-created_at"
    )
    page_obj = Paginator(qs, 20).get_page(request.GET.get("page"))
    return render(
        request,
        "admin_panel/reviews.html",
        {"page_obj": page_obj, "reviews": page_obj.object_list},
    )


@admin_required
@require_POST
def delete_review_view(request, pk):
    review = get_object_or_404(Review, pk=pk)
    review.delete()
    messages.warning(request, "Review removed by administrator.")
    return redirect("admin_panel:reviews")


@admin_required
def reports_view(request):
    """Manage user-submitted moderation reports and contact inquiries."""
    tab = request.GET.get("tab", "reports").strip().lower()
    reports = Report.objects.select_related(
        "reporter", "reported_user", "reported_project", "reported_review"
    ).order_by("-created_at")[:50]
    contacts = ContactMessage.objects.order_by("-created_at")[:50]
    return render(
        request,
        "admin_panel/reports.html",
        {
            "tab": tab if tab in ("reports", "contacts") else "reports",
            "reports": reports,
            "contacts": contacts,
        },
    )


@admin_required
@require_POST
def update_report_status_view(request, pk):
    report = get_object_or_404(Report, pk=pk)
    new_status = request.POST.get("status", "").strip().upper()
    if new_status in {c[0] for c in Report.Status.choices}:
        report.status = new_status
        report.resolved_by = request.user
        notes = request.POST.get("admin_notes", "").strip()
        if notes:
            report.admin_notes = notes
        report.save()
        messages.success(request, f"Report #{report.pk} marked {report.get_status_display()}.")
    return redirect("admin_panel:reports")


@admin_required
@require_POST
def update_contact_status_view(request, pk):
    contact = get_object_or_404(ContactMessage, pk=pk)
    new_status = request.POST.get("status", "").strip().upper()
    if new_status in {c[0] for c in ContactMessage.Status.choices}:
        contact.status = new_status
        contact.save(update_fields=["status", "updated_at"])
        messages.success(request, f"Inquiry from {contact.name} updated.")
    return redirect(f"{reverse('admin_panel:reports')}?tab=contacts")
