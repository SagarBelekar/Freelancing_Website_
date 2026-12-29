"""
Root URL configuration for FreelanceHub.
Phase 2 & 3 routes are now active (core, accounts, freelancers, clients, projects).
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "FreelanceHub Administration"
admin.site.site_title = "FreelanceHub Admin"
admin.site.index_title = "Platform Management Dashboard"

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("admin/", include("core.admin_urls")),
    path("", include("core.urls")),
    path("accounts/", include("accounts.urls")),
    path("freelancers/", include("freelancers.urls")),
    path("clients/", include("clients.urls")),
    path("projects/", include("projects.urls")),
    path("proposals/", include("proposals.urls")),
    path("contracts/", include("contracts.urls")),
    path("messages/", include("messaging.urls")),
    path("notifications/", include("notifications.urls")),
    path("reviews/", include("reviews.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
