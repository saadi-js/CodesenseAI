from django.contrib import admin

from .models import Assessment, Question, Submission


@admin.register(Assessment)
class AssessmentAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "is_active", "created_at")
    search_fields = ("title", "slug")
    list_filter = ("is_active",)


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ("assessment", "title", "order", "allowed_languages")
    search_fields = ("title", "assessment__title")
    list_filter = ("assessment",)


@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    list_display = ("candidate_name", "assessment", "question", "language", "created_at")
    search_fields = ("candidate_name", "assessment__title", "question__title")
    list_filter = ("language", "assessment")