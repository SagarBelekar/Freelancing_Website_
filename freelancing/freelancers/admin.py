from django.contrib import admin
from .models import FreelancerProfile, FreelancerSkill, Portfolio


class FreelancerSkillInline(admin.TabularInline):
    model = FreelancerSkill
    extra = 0


class PortfolioInline(admin.StackedInline):
    model = Portfolio
    extra = 0


@admin.register(FreelancerProfile)
class FreelancerProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "professional_title", "hourly_rate", "experience_level", "availability", "is_featured")
    list_filter = ("availability", "experience_level", "is_featured")
    search_fields = ("user__username", "user__email", "user__first_name", "user__last_name", "professional_title", "location")
    list_editable = ("is_featured",)
    readonly_fields = ("created_at", "updated_at")
    inlines = [FreelancerSkillInline, PortfolioInline]


@admin.register(FreelancerSkill)
class FreelancerSkillAdmin(admin.ModelAdmin):
    list_display = ("freelancer", "skill", "proficiency", "added_at")
    list_filter = ("proficiency",)
    search_fields = ("freelancer__user__username", "skill__name")


@admin.register(Portfolio)
class PortfolioAdmin(admin.ModelAdmin):
    list_display = ("title", "freelancer", "completed_date", "created_at")
    search_fields = ("title", "description", "technologies", "freelancer__user__username")
