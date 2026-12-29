"""Django signals to automatically create FreelancerProfile or ClientProfile."""

from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import User


@receiver(post_save, sender=User)
def create_user_role_profile(sender, instance, created, **kwargs):
    """Automatically provision the matching role profile upon user creation."""
    if not created:
        return
    if instance.role == User.Role.FREELANCER:
        from freelancers.models import FreelancerProfile

        FreelancerProfile.objects.get_or_create(user=instance)
    elif instance.role == User.Role.CLIENT:
        from clients.models import ClientProfile

        ClientProfile.objects.get_or_create(user=instance)
