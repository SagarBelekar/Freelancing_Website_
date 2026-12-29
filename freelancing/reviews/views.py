"""Reviews and ratings views."""

from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.db.models import Avg
from django.http import Http404
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from contracts.models import Contract
from notifications.models import Notification
from .forms import ReviewForm
from .models import Review


@login_required
def submit_review_view(request, contract_id):
    """Allow a participant of a COMPLETED contract to submit one review for the other party."""
    contract = get_object_or_404(
        Contract.objects.select_related("project", "client", "freelancer"),
        pk=contract_id,
    )

    if request.user.pk not in (contract.client_id, contract.freelancer_id):
        raise Http404("Contract not found.")

    if contract.status != Contract.Status.COMPLETED:
        messages.warning(request, "Reviews can only be submitted after the contract is completed.")
        return redirect("contracts:detail", pk=contract.pk)

    if Review.objects.filter(contract=contract, reviewer=request.user).exists():
        messages.info(request, "You have already submitted a review for this contract.")
        return redirect("contracts:detail", pk=contract.pk)

    reviewee = contract.freelancer if request.user.pk == contract.client_id else contract.client

    if request.method == "POST":
        form = ReviewForm(request.POST)
        if form.is_valid():
            review = form.save(commit=False)
            review.contract = contract
            review.reviewer = request.user
            review.reviewee = reviewee
            review.full_clean()
            review.save()

            Notification.objects.create(
                recipient=reviewee,
                actor=request.user,
                notification_type=Notification.NotificationType.NEW_REVIEW,
                title=f"New {review.rating}-star review received",
                message=(
                    f"{request.user.display_name} left a {review.rating}/5 review on "
                    f"\"{contract.project.title}\"."
                ),
                link_url=reverse("reviews:list"),
            )
            messages.success(request, f"Thank you! Your {review.rating}/5 review for {reviewee.display_name} was published.")
            return redirect("contracts:detail", pk=contract.pk)
    else:
        form = ReviewForm()

    return render(
        request,
        "reviews/review_form.html",
        {
            "contract": contract,
            "reviewee": reviewee,
            "form": form,
        },
    )


@login_required
def my_reviews_view(request):
    """Display reviews received and reviews given by the authenticated user."""
    tab = request.GET.get("tab", "received").strip().lower()
    received_qs = Review.objects.filter(reviewee=request.user).select_related(
        "reviewer", "contract", "contract__project"
    )
    given_qs = Review.objects.filter(reviewer=request.user).select_related(
        "reviewee", "contract", "contract__project"
    )
    avg_rating = received_qs.aggregate(avg=Avg("rating"))["avg"]
    avg_rating = round(avg_rating, 1) if avg_rating is not None else 0.0

    return render(
        request,
        "reviews/my_reviews.html",
        {
            "tab": tab if tab in ("received", "given") else "received",
            "received_reviews": received_qs,
            "given_reviews": given_qs,
            "avg_rating": avg_rating,
            "received_count": received_qs.count(),
            "given_count": given_qs.count(),
        },
    )
