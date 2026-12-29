# FreelanceHub — Full-Stack Freelancing Marketplace

A complete, modern, responsive freelancing marketplace built with **Python, Django, Django Templates, SQLite3, HTML5, CSS3, Vanilla JavaScript, and Bootstrap 5**.

## Strict Technology Stack
- **Backend:** Python 3.11+, Django 5.1.4, Django ORM
- **Database:** SQLite3 (`db.sqlite3`)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Bootstrap 5.3, Bootstrap Icons

## Quick Start (Local Development)

1. Navigate to the Django project directory:
   ```bash
   cd freelancehub
   ```
2. Create and activate a virtual environment:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate   # Windows: .venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Apply database migrations:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```
5. Load sample marketplace data (optional, for local testing):
   ```bash
   python manage.py seed_freelancehub
   ```
   Sample accounts created for local testing (remove or change passwords before any public deployment):
   - **Client:** `acme_client` / `DemoPass123!`
   - **Freelancer:** `alex_dev` / `DemoPass123!`
   - **Freelancer:** `priya_ui` / `DemoPass123!`
6. Create a platform administrator account:
   ```bash
   python manage.py createsuperuser
   ```
7. Start the development server:
   ```bash
   python manage.py runserver
   ```
   Visit `http://127.0.0.1:8000/`.

## Environment Variables (Production)
Set these in your shell/hosting environment before deploying:
- `DJANGO_SECRET_KEY` — Strong random secret key (required when `DJANGO_DEBUG=False`)
- `DJANGO_DEBUG` — Set to `False` in production
- `DJANGO_ALLOWED_HOSTS` — Comma-separated allowed hostnames (e.g., `freelancehub.example.com`)
- `DJANGO_EMAIL_BACKEND` — SMTP backend for real password-reset emails

## Key Routes
| Section | Path |
|---|---|
| Homepage & Public Pages | `/`, `/categories/`, `/about/`, `/contact/`, `/faq/`, `/privacy/`, `/terms/` |
| Authentication | `/accounts/register/`, `/accounts/login/`, `/accounts/password-change/`, `/accounts/password-reset/` |
| Freelancer Module | `/freelancers/`, `/freelancers/dashboard/`, `/freelancers/profile/edit/`, `/freelancers/portfolio/` |
| Client Module | `/clients/dashboard/`, `/clients/profile/edit/` |
| Projects | `/projects/`, `/projects/create/`, `/projects/my-projects/`, `/projects/<slug>/` |
| Proposals | `/proposals/my-proposals/`, `/proposals/project/<slug>/`, `/proposals/submit/<slug>/` |
| Contracts & Deliverables | `/contracts/`, `/contracts/<id>/` |
| Messaging (HTTP + JS Polling) | `/messages/`, `/messages/<id>/`, `/messages/<id>/poll/` |
| Notifications | `/notifications/`, `/notifications/unread-count/` |
| Reviews & Ratings | `/reviews/`, `/reviews/contract/<contract_id>/submit/` |
| Custom Admin Console | `/admin/` (users, projects, categories, contracts, reviews, reports, contact inquiries) |
| Built-in Django Admin | `/django-admin/` |

## Project Structure
```text
freelancehub/
├── manage.py
├── requirements.txt
├── freelancehub/       # Project settings, root URLs, WSGI/ASGI
├── core/               # Public pages, ContactMessage, Report, validators, custom /admin/ console, seed command
├── accounts/           # Custom User model, auth views, signals, RBAC decorators
├── projects/           # Category, Skill, Project, ProjectAttachment CRUD & filtering
├── freelancers/        # FreelancerProfile, FreelancerSkill, Portfolio, talent directory
├── clients/            # ClientProfile & client dashboard
├── proposals/          # Proposal submission, editing, withdrawal, accept/reject (creates Contract)
├── contracts/          # Contract workspace, WorkSubmission versioning, RevisionRequest, completion
├── messaging/          # Private Conversation & Message threads with AJAX send & polling
├── notifications/      # Notification center & unread-counts context processor
├── reviews/            # Mutual 1–5 star contract reviews & rating aggregation
├── static/             # Custom CSS (style.css, dashboard.css) & Vanilla JS (main.js, dashboard.js)
└── templates/          # Django HTML templates styled with Bootstrap 5
```
