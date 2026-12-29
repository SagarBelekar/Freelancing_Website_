"""Authentication views: register, login, logout, password management, dashboard routing."""

from django.contrib import messages
from django.contrib.auth import login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.views import (
    PasswordChangeView,
    PasswordResetCompleteView,
    PasswordResetConfirmView,
    PasswordResetDoneView,
    PasswordResetView,
)
from django.shortcuts import redirect, render
from django.urls import reverse_lazy
from django.utils.http import url_has_allowed_host_and_scheme
from .decorators import anonymous_required
from .forms import (
    StyledPasswordChangeForm,
    StyledPasswordResetForm,
    StyledSetPasswordForm,
    UserLoginForm,
    UserRegistrationForm,
)


@anonymous_required
def register_view(request):
    """Handle Freelancer and Client registration with automatic profile provisioning."""
    initial_role = request.GET.get("role", "").upper()
    initial = {}
    if initial_role in ("FREELANCER", "CLIENT"):
        initial["role"] = initial_role

    if request.method == "POST":
        form = UserRegistrationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            role_label = "Freelancer" if user.is_freelancer else "Client"
            messages.success(
                request,
                f"Welcome to FreelanceHub, {user.display_name}! Your {role_label} account is ready.",
            )
            return redirect("accounts:dashboard_redirect")
        messages.error(request, "Please correct the highlighted errors below.")
    else:
        form = UserRegistrationForm(initial=initial)

    return render(request, "accounts/register.html", {"form": form})


@anonymous_required
def login_view(request):
    """Authenticate users by username or email and respect remember-me setting."""
    next_url = request.GET.get("next", "")

    if request.method == "POST":
        form = UserLoginForm(request, data=request.POST)
        next_url = request.POST.get("next", "")
        if form.is_valid():
            user = form.get_user()
            login(request, user)
            if not form.cleaned_data.get("remember_me"):
                request.session.set_expiry(0)
            else:
                request.session.set_expiry(60 * 60 * 24 * 7)
            messages.success(request, f"Welcome back, {user.display_name}!")
            if next_url and url_has_allowed_host_and_scheme(
                next_url,
                allowed_hosts={request.get_host()},
                require_https=request.is_secure(),
            ):
                return redirect(next_url)
            return redirect("accounts:dashboard_redirect")
        messages.error(request, "Login failed. Please check your username/email and password.")
    else:
        form = UserLoginForm(request)

    return render(request, "accounts/login.html", {"form": form, "next": next_url})


@login_required
def logout_view(request):
    """Securely log out the current user via POST (or redirect safely on GET)."""
    if request.method == "POST":
        logout(request)
        messages.info(request, "You have been signed out successfully.")
        return redirect("core:home")
    return redirect("accounts:dashboard_redirect")


@login_required
def dashboard_redirect_view(request):
    """Send authenticated users to their role-specific dashboard."""
    if request.user.is_platform_admin and not request.user.is_freelancer and not request.user.is_client:
        return redirect("admin_panel:dashboard")
    if request.user.is_client:
        return redirect("clients:dashboard")
    return redirect("freelancers:dashboard")


class CustomPasswordChangeView(PasswordChangeView):
    form_class = StyledPasswordChangeForm
    template_name = "accounts/password_change.html"
    success_url = reverse_lazy("accounts:dashboard_redirect")

    def form_valid(self, form):
        messages.success(self.request, "Your password has been updated successfully.")
        return super().form_valid(form)


class CustomPasswordResetView(PasswordResetView):
    form_class = StyledPasswordResetForm
    template_name = "accounts/password_reset.html"
    email_template_name = "accounts/password_reset_email.txt"
    subject_template_name = "accounts/password_reset_subject.txt"
    success_url = reverse_lazy("accounts:password_reset_done")


class CustomPasswordResetDoneView(PasswordResetDoneView):
    template_name = "accounts/password_reset_done.html"


class CustomPasswordResetConfirmView(PasswordResetConfirmView):
    form_class = StyledSetPasswordForm
    template_name = "accounts/password_reset_confirm.html"
    success_url = reverse_lazy("accounts:password_reset_complete")


class CustomPasswordResetCompleteView(PasswordResetCompleteView):
    template_name = "accounts/password_reset_complete.html"
