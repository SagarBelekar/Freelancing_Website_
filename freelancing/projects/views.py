"""Complete Phase 4 Project Management views: browse, search, filter, create, edit, delete, publish, close, and attachments."""

from django.conf import settings
from django.contrib import messages
from django.core.paginator import Paginator
from django.db.models import Count, F, Q
from django.http import Http404
from django.shortcuts import get_object_or_404, redirect, render
from accounts.decorators import client_required
from .forms import ProjectAttachmentForm, ProjectForm
from .models import Category, Project, ProjectAttachment


SORT_OPTIONS = {
    "newest": ("-created_at", "Newest First"),
    "budget_high": ("-max_budget", "Highest Budget"),
    "budget_low": ("min_budget", "Lowest Budget"),
    "most_bids": ("-bid_count", "Most Proposals"),
}


def project_list_view(request):
    """Public searchable, filterable, sortable, and paginated listing of open projects."""
    qs = (
        Project.objects.select_related("client", "category")
        .prefetch_related("skills")
        .filter(status=Project.Status.OPEN)
        .annotate(bid_count=Count("proposals", filter=~Q(proposals__status="WITHDRAWN")))
    )

    query = request.GET.get("q", "").strip()
    category_slug = request.GET.get("category", "").strip()
    experience = request.GET.get("experience", "").strip()
    project_type = request.GET.get("type", "").strip()
    min_budget = request.GET.get("min_budget", "").strip()
    max_budget = request.GET.get("max_budget", "").strip()
    sort_key = request.GET.get("sort", "newest").strip()

    if query:
        qs = qs.filter(
            Q(title__icontains=query)
            | Q(description__icontains=query)
            | Q(skills__name__icontains=query)
            | Q(category__name__icontains=query)
        ).distinct()
    if category_slug:
        qs = qs.filter(category__slug=category_slug)
    if experience:
        qs = qs.filter(experience_level=experience)
    if project_type:
        qs = qs.filter(project_type=project_type)
    if min_budget:
        try:
            qs = qs.filter(max_budget__gte=float(min_budget))
        except ValueError:
            pass
    if max_budget:
        try:
            qs = qs.filter(min_budget__lte=float(max_budget))
        except ValueError:
            pass

    order_field = SORT_OPTIONS.get(sort_key, SORT_OPTIONS["newest"])[0]
    qs = qs.order_by(order_field, "-created_at")

    paginator = Paginator(qs, getattr(settings, "PROJECTS_PER_PAGE", 9))
    page_obj = paginator.get_page(request.GET.get("page"))

    context = {
        "page_obj": page_obj,
        "projects": page_obj.object_list,
        "total_results": paginator.count,
        "categories": Category.objects.filter(is_active=True),
        "experience_choices": Project.ExperienceLevel.choices,
        "type_choices": Project.ProjectType.choices,
        "sort_options": [(k, v[1]) for k, v in SORT_OPTIONS.items()],
        "filters": {
            "q": query,
            "category": category_slug,
            "experience": experience,
            "type": project_type,
            "min_budget": min_budget,
            "max_budget": max_budget,
            "sort": sort_key,
        },
    }
    return render(request, "projects/project_list.html", context)


def project_detail_view(request, slug):
    """Display full project details. Draft projects are restricted to owner or staff."""
    project = get_object_or_404(
        Project.objects.select_related("client", "category").prefetch_related("skills", "attachments"),
        slug=slug,
    )

    is_owner = request.user.is_authenticated and project.client_id == request.user.pk
    is_admin = request.user.is_authenticated and request.user.is_platform_admin

    if project.status == Project.Status.DRAFT and not (is_owner or is_admin):
        raise Http404("This project is currently a draft and not publicly available.")

    # Avoid inflating views when owner refreshes their own project
    if not is_owner:
        Project.objects.filter(pk=project.pk).update(views_count=F("views_count") + 1)
        project.views_count += 1

    attachment_form = ProjectAttachmentForm() if is_owner else None
    existing_proposal = None
    if request.user.is_authenticated and request.user.is_freelancer:
        from proposals.models import Proposal

        existing_proposal = Proposal.objects.filter(
            project=project, freelancer=request.user
        ).first()

    return render(
        request,
        "projects/project_detail.html",
        {
            "project": project,
            "is_owner": is_owner,
            "attachment_form": attachment_form,
            "existing_proposal": existing_proposal,
        },
    )


@client_required
def my_projects_view(request):
    """Client dashboard table listing all posted projects with status filter and actions."""
    status_filter = request.GET.get("status", "").strip().upper()
    qs = (
        Project.objects.filter(client=request.user)
        .select_related("category")
        .annotate(bid_count=Count("proposals", filter=~Q(proposals__status="WITHDRAWN")))
        .order_by("-created_at")
    )

    valid_statuses = {choice[0] for choice in Project.Status.choices}
    if status_filter in valid_statuses:
        qs = qs.filter(status=status_filter)
    else:
        status_filter = ""

    paginator = Paginator(qs, 10)
    page_obj = paginator.get_page(request.GET.get("page"))

    counts = Project.objects.filter(client=request.user).aggregate(
        all=Count("id"),
        draft=Count("id", filter=Q(status=Project.Status.DRAFT)),
        open=Count("id", filter=Q(status=Project.Status.OPEN)),
        in_progress=Count("id", filter=Q(status=Project.Status.IN_PROGRESS)),
        completed=Count("id", filter=Q(status=Project.Status.COMPLETED)),
        closed=Count("id", filter=Q(status=Project.Status.CLOSED)),
    )

    return render(
        request,
        "projects/my_projects.html",
        {
            "page_obj": page_obj,
            "projects": page_obj.object_list,
            "status_filter": status_filter,
            "status_choices": Project.Status.choices,
            "counts": counts,
        },
    )


@client_required
def project_create_view(request):
    """Allow authenticated clients to create a new project with optional attachments."""
    if request.method == "POST":
        form = ProjectForm(request.POST)
        if form.is_valid():
            project = form.save(commit=False)
            project.client = request.user
            project.save()
            form.save_m2m()

            # Save any uploaded supporting files cleanly with validation
            uploaded_files = request.FILES.getlist("attachments")
            for f in uploaded_files:
                att_form = ProjectAttachmentForm(files={"file": f})
                if att_form.is_valid():
                    attachment = att_form.save(commit=False)
                    attachment.project = project
                    attachment.uploaded_by = request.user
                    attachment.save()
                else:
                    messages.warning(
                        request,
                        f"Skipped attachment '{f.name}': {att_form.errors['file'][0]}",
                    )

            status_label = "published" if project.status == Project.Status.OPEN else "saved as a draft"
            messages.success(request, f"Project '{project.title}' has been {status_label}.")
            return redirect("projects:detail", slug=project.slug)
        messages.error(request, "Please correct the errors highlighted below.")
    else:
        form = ProjectForm()

    return render(
        request,
        "projects/project_form.html",
        {"form": form, "mode": "create", "page_title": "Post a New Project"},
    )


@client_required
def project_edit_view(request, slug):
    """Allow the owning client to update an existing project."""
    project = get_object_or_404(Project, slug=slug, client=request.user)
    if project.status in (Project.Status.COMPLETED, Project.Status.CANCELLED):
        messages.warning(request, "Completed or cancelled projects cannot be edited.")
        return redirect("projects:detail", slug=project.slug)

    if request.method == "POST":
        form = ProjectForm(request.POST, instance=project)
        if form.is_valid():
            updated = form.save()
            messages.success(request, f"Project '{updated.title}' updated successfully.")
            return redirect("projects:detail", slug=updated.slug)
        messages.error(request, "Please correct the errors highlighted below.")
    else:
        form = ProjectForm(instance=project)

    return render(
        request,
        "projects/project_form.html",
        {
            "form": form,
            "project": project,
            "mode": "edit",
            "page_title": f"Edit Project: {project.title}",
        },
    )


@client_required
def project_delete_view(request, slug):
    """Delete a client-owned project (POST only)."""
    project = get_object_or_404(Project, slug=slug, client=request.user)
    if request.method == "POST":
        if project.status == Project.Status.IN_PROGRESS:
            messages.error(
                request,
                "Projects currently in progress cannot be deleted. Cancel the active contract first.",
            )
            return redirect("projects:detail", slug=project.slug)
        title = project.title
        project.delete()
        messages.info(request, f"Project '{title}' has been deleted.")
        return redirect("projects:my_projects")
    return redirect("projects:detail", slug=project.slug)


@client_required
def project_status_action_view(request, slug, action):
    """Quick owner actions to publish a draft or close/reopen a project (POST only)."""
    project = get_object_or_404(Project, slug=slug, client=request.user)
    if request.method != "POST":
        return redirect("projects:detail", slug=project.slug)

    if action == "publish" and project.status in (Project.Status.DRAFT, Project.Status.CLOSED):
        project.status = Project.Status.OPEN
        project.save(update_fields=["status", "updated_at"])
        messages.success(request, f"Project '{project.title}' is now Open and accepting proposals.")
    elif action == "close" and project.status == Project.Status.OPEN:
        project.status = Project.Status.CLOSED
        project.save(update_fields=["status", "updated_at"])
        messages.info(request, f"Project '{project.title}' has been closed to new proposals.")
    elif action == "cancel" and project.status in (Project.Status.DRAFT, Project.Status.OPEN):
        project.status = Project.Status.CANCELLED
        project.save(update_fields=["status", "updated_at"])
        messages.warning(request, f"Project '{project.title}' has been cancelled.")
    else:
        messages.error(request, "That status change is not allowed for this project right now.")

    next_page = request.POST.get("next", "")
    if next_page == "my_projects":
        return redirect("projects:my_projects")
    return redirect("projects:detail", slug=project.slug)


@client_required
def attachment_upload_view(request, slug):
    """Upload a supporting attachment to a client-owned project."""
    project = get_object_or_404(Project, slug=slug, client=request.user)
    if request.method == "POST":
        form = ProjectAttachmentForm(request.POST, request.FILES)
        if form.is_valid():
            att = form.save(commit=False)
            att.project = project
            att.uploaded_by = request.user
            att.save()
            messages.success(request, f"Attachment '{att.original_filename}' uploaded.")
        else:
            err = form.errors.get("file", ["Invalid file."])[0]
            messages.error(request, err)
    return redirect("projects:detail", slug=project.slug)


@client_required
def attachment_delete_view(request, slug, attachment_id):
    """Remove an attachment from a client-owned project."""
    project = get_object_or_404(Project, slug=slug, client=request.user)
    if request.method == "POST":
        attachment = get_object_or_404(ProjectAttachment, pk=attachment_id, project=project)
        filename = attachment.original_filename
        if attachment.file:
            attachment.file.delete(save=False)
        attachment.delete()
        messages.info(request, f"Attachment '{filename}' removed.")
    return redirect("projects:detail", slug=project.slug)
