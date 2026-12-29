from django.urls import path
from . import views

app_name = "contracts"

urlpatterns = [
    path("", views.contract_list_view, name="list"),
    path("<int:pk>/", views.contract_detail_view, name="detail"),
    path("<int:pk>/submit-work/", views.submit_work_view, name="submit_work"),
    path("<int:pk>/cancel/", views.cancel_contract_view, name="cancel"),
    path("submissions/<int:submission_id>/request-revision/", views.request_revision_view, name="request_revision"),
    path("submissions/<int:submission_id>/approve/", views.approve_work_view, name="approve_work"),
]
