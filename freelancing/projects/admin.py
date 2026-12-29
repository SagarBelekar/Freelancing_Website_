from django.contrib import admin
from .models import Category, Project, ProjectAttachment, Skill


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "icon", "is_active", "order")
    list_filter = ("is_active",)
    search_fields = ("name", "description")
    prepopulated_fields = {"slug": ("name",)}
    list_editable = ("is_active", "order")


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "category")
    list_filter = ("category",)
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}


class ProjectAttachmentInline(admin.TabularInline):
    model = ProjectAttachment
    extra = 0
    readonly_fields = ("original_filename", "uploaded_by", "uploaded_at")


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "client", "category", "project_type", "budget_display", "status", "is_featured", "created_at")
    list_filter = ("status", "project_type", "experience_level", "is_featured", "category")
    search_fields = ("title", "description", "client__username", "client__email")
    prepopulated_fields = {"slug": ("title",)}
    filter_horizontal = ("skills",)
    readonly_fields = ("views_count", "created_at", "updated_at")
    list_editable = ("status", "is_featured")
    inlines = [ProjectAttachmentInline]


@admin.register(ProjectAttachment)
class ProjectAttachmentAdmin(admin.ModelAdmin):
    list_display = ("original_filename", "project", "uploaded_by", "uploaded_at")
    search_fields = ("original_filename", "project__title")
    readonly_fields = ("uploaded_at",)
