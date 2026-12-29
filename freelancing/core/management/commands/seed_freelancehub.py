"""Idempotent management command to seed realistic sample data for FreelanceHub."""

from datetime import date, timedelta
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone
from contracts.models import Contract, WorkSubmission
from messaging.models import Conversation, Message
from notifications.models import Notification
from projects.models import Category, Project, Skill
from proposals.models import Proposal
from reviews.models import Review

User = get_user_model()


class Command(BaseCommand):
    help = "Populate FreelanceHub SQLite database with sample categories, skills, users, projects, proposals, contracts, messages, and reviews."

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE("Seeding FreelanceHub sample data..."))

        # 1. Categories
        categories_data = [
            ("Web Development", "bi-code-slash", "Full-stack sites, Django apps, APIs, and e-commerce builds.", 1),
            ("UI/UX Design", "bi-palette", "Modern interfaces, wireframes, design systems, and prototypes.", 2),
            ("Mobile Apps", "bi-phone", "iOS, Android, and cross-platform mobile product development.", 3),
            ("Writing & Content", "bi-pen", "Technical docs, SEO articles, SaaS copywriting, and editing.", 4),
            ("Digital Marketing", "bi-graph-up-arrow", "Paid acquisition, SEO audits, email funnels, and growth.", 5),
            ("Data & Analytics", "bi-bar-chart-line", "Dashboards, SQL reporting, ETL pipelines, and forecasting.", 6),
        ]
        categories = {}
        for name, icon, desc, order in categories_data:
            cat, _ = Category.objects.get_or_create(
                name=name,
                defaults={"icon": icon, "description": desc, "order": order},
            )
            categories[name] = cat

        # 2. Skills
        skill_specs = [
            ("Python", "Web Development"),
            ("Django", "Web Development"),
            ("Bootstrap 5", "Web Development"),
            ("HTML5 & CSS3", "Web Development"),
            ("Vanilla JavaScript", "Web Development"),
            ("SQLite", "Data & Analytics"),
            ("Figma", "UI/UX Design"),
            ("SEO", "Digital Marketing"),
            ("Technical Writing", "Writing & Content"),
            ("Data Visualization", "Data & Analytics"),
        ]
        skills = {}
        for s_name, cat_name in skill_specs:
            sk, _ = Skill.objects.get_or_create(
                name=s_name,
                defaults={"category": categories[cat_name]},
            )
            skills[s_name] = sk

        # 3. Demo users (change or remove demo credentials before deploying publicly)
        def ensure_user(username, email, first_name, last_name, role, password):
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    "email": email,
                    "first_name": first_name,
                    "last_name": last_name,
                    "role": role,
                    "is_email_verified": True,
                },
            )
            if created:
                user.set_password(password)
                user.save()
            return user

        client1 = ensure_user("acme_client", "client@freelancehub.local", "Elena", "Vance", User.Role.CLIENT, "DemoPass123!")
        free1 = ensure_user("alex_dev", "alex@freelancehub.local", "Alex", "Morgan", User.Role.FREELANCER, "DemoPass123!")
        free2 = ensure_user("priya_ui", "priya@freelancehub.local", "Priya", "Nair", User.Role.FREELANCER, "DemoPass123!")

        # Update profiles created by signals
        if hasattr(free1, "freelancer_profile"):
            fp1 = free1.freelancer_profile
            fp1.professional_title = "Senior Python & Django Full-Stack Developer"
            fp1.bio = "I build scalable, secure web platforms and REST APIs with Django, Bootstrap 5, and SQLite."
            fp1.hourly_rate = Decimal("75.00")
            fp1.location = "Austin, USA"
            fp1.is_featured = True
            fp1.save()

        if hasattr(free2, "freelancer_profile"):
            fp2 = free2.freelancer_profile
            fp2.professional_title = "Lead Product & UI/UX Designer"
            fp2.bio = "Clean SaaS dashboards, design systems, and conversion-focused landing pages crafted in Figma."
            fp2.hourly_rate = Decimal("68.00")
            fp2.location = "London, UK"
            fp2.is_featured = True
            fp2.save()

        # 4. Projects
        proj_open, _ = Project.objects.get_or_create(
            title="Build a Multi-Vendor Django Booking Portal",
            defaults={
                "client": client1,
                "category": categories["Web Development"],
                "description": "Looking for an experienced Django developer to build a clean booking platform with calendars, role-based dashboards, and SQLite persistence.",
                "min_budget": Decimal("2500.00"),
                "max_budget": Decimal("4000.00"),
                "project_type": Project.ProjectType.FIXED,
                "experience_level": Project.ExperienceLevel.EXPERT,
                "delivery_deadline": date.today() + timedelta(days=30),
                "status": Project.Status.OPEN,
                "is_featured": True,
            },
        )
        proj_open.skills.set([skills["Python"], skills["Django"], skills["Bootstrap 5"]])

        proj_done, _ = Project.objects.get_or_create(
            title="Redesign B2B Analytics Dashboard in Bootstrap 5",
            defaults={
                "client": client1,
                "category": categories["UI/UX Design"],
                "description": "Modernize our legacy executive reporting portal using clean Bootstrap 5 components, crisp cards, and responsive navigation.",
                "min_budget": Decimal("1200.00"),
                "max_budget": Decimal("1800.00"),
                "project_type": Project.ProjectType.FIXED,
                "experience_level": Project.ExperienceLevel.INTERMEDIATE,
                "delivery_deadline": date.today() - timedelta(days=5),
                "status": Project.Status.COMPLETED,
                "is_featured": True,
            },
        )
        proj_done.skills.set([skills["Figma"], skills["HTML5 & CSS3"], skills["Bootstrap 5"]])

        # 5. Proposal & Completed Contract with submission and mutual reviews
        prop_open, _ = Proposal.objects.get_or_create(
            project=proj_open,
            freelancer=free1,
            defaults={
                "cover_letter": "I have delivered 10+ production Django marketplaces with role-based dashboards and clean Bootstrap 5 UIs. I can ship an MVP milestone inside two weeks.",
                "proposed_budget": Decimal("3200.00"),
                "estimated_delivery_days": 21,
                "status": Proposal.Status.PENDING,
            },
        )

        prop_done, _ = Proposal.objects.get_or_create(
            project=proj_done,
            freelancer=free2,
            defaults={
                "cover_letter": "I specialize in modern SaaS dashboards and crisp Bootstrap 5 layouts. Happy to share a component library and responsive templates.",
                "proposed_budget": Decimal("1500.00"),
                "estimated_delivery_days": 10,
                "status": Proposal.Status.ACCEPTED,
            },
        )

        contract_done, _ = Contract.objects.get_or_create(
            accepted_proposal=prop_done,
            defaults={
                "client": client1,
                "freelancer": free2,
                "project": proj_done,
                "contract_amount": Decimal("1500.00"),
                "expected_completion_date": date.today() - timedelta(days=5),
                "completed_at": timezone.now() - timedelta(days=3),
                "status": Contract.Status.COMPLETED,
            },
        )

        WorkSubmission.objects.get_or_create(
            contract=contract_done,
            version=1,
            defaults={
                "submitted_by": free2,
                "title": "Final Responsive Bootstrap 5 Dashboard Templates",
                "description": "Delivered all dashboard views, responsive mobile sidebar, KPI cards, and reusable component styles.",
                "external_link": "https://example.com/demo-dashboard",
                "status": WorkSubmission.Status.APPROVED,
                "reviewed_at": timezone.now() - timedelta(days=3),
            },
        )

        Review.objects.get_or_create(
            contract=contract_done,
            reviewer=client1,
            defaults={
                "reviewee": free2,
                "rating": 5,
                "comment": "Outstanding UI craftsmanship, fast turnaround, and crystal-clear communication throughout the project!",
            },
        )

        # 6. Sample Conversation & Notifications
        p1, p2 = (client1, free1) if client1.pk < free1.pk else (free1, client1)
        conv, _ = Conversation.objects.get_or_create(
            participant_one=p1,
            participant_two=p2,
            project=proj_open,
        )
        if not conv.messages.exists():
            Message.objects.create(
                conversation=conv,
                sender=client1,
                body="Hi Alex, thanks for submitting your proposal! Are you available for a quick kickoff chat this week?",
            )

        if not Notification.objects.filter(recipient=client1).exists():
            Notification.objects.create(
                recipient=client1,
                actor=free1,
                notification_type=Notification.NotificationType.PROPOSAL_RECEIVED,
                title="New Proposal Received",
                message=f"{free1.display_name} submitted a $3,200 proposal on '{proj_open.title}'.",
                link_url=f"/proposals/{prop_open.pk}/",
            )

        self.stdout.write(self.style.SUCCESS("Sample data seeded successfully!"))
        self.stdout.write("Demo accounts (local testing only — change passwords before production):")
        self.stdout.write("  Client:     acme_client / DemoPass123!")
        self.stdout.write("  Freelancer: alex_dev / DemoPass123!")
        self.stdout.write("  Freelancer: priya_ui / DemoPass123!")
