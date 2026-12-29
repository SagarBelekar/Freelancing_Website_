"""Role-based access control decorators for FreelanceHub views."""

from functools import wraps
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect


def anonymous_required(view_func):
    """Redirect already-authenticated users to their dashboard."""

    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        if request.user.is_authenticated:
            return redirect("accounts:dashboard_redirect")
        return view_func(request, *args, **kwargs)

    return wrapper


def role_required(*allowed_roles):
    """Restrict view access to authenticated users with one of the allowed roles."""

    def decorator(view_func):
        @login_required
        @wraps(view_func)
        def wrapper(request, *args, **kwargs):
            if request.user.is_superuser or request.user.role in allowed_roles:
                return view_func(request, *args, **kwargs)
            messages.error(request, "You do not have permission to access that page.")
            return redirect("accounts:dashboard_redirect")

        return wrapper

    return decorator


def freelancer_required(view_func):
    """Allow access only to Freelancer accounts."""

    @login_required
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        if request.user.is_freelancer:
            return view_func(request, *args, **kwargs)
        messages.error(request, "This area is reserved for freelancer accounts.")
        return redirect("accounts:dashboard_redirect")

    return wrapper


def client_required(view_func):
    """Allow access only to Client accounts."""

    @login_required
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        if request.user.is_client:
            return view_func(request, *args, **kwargs)
        messages.error(request, "This area is reserved for client accounts.")
        return redirect("accounts:dashboard_redirect")

    return wrapper


def admin_required(view_func):
    """Allow access only to staff, superusers, or ADMIN role users."""

    @login_required
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        if request.user.is_platform_admin:
            return view_func(request, *args, **kwargs)
        messages.error(request, "Administrator privileges are required to view that page.")
        return redirect("core:home")

    return wrapper
