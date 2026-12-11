# Portfolio

Personal developer portfolio for **Star Hang Songmi Limbu** — backend,
full-stack, and AI/ML work.

The site is being rebuilt from scratch. The old GitHub Pages page remains in
`index.html`, and `CNAME` still belongs to Pages, until the new stack is
deployed. Do not delete either file before DNS cutover.

## Status

Phase 2 complete: backend skeleton, content models, Django Admin, upload
validation, initial migrations, and the health endpoint. There is no public
content API or frontend yet.

## Stack

- Backend: Python 3.12, Django 5.2 LTS, Django REST Framework, PostgreSQL 17
- Frontend, from Phase 5: React 19, TypeScript, Vite, Tailwind CSS 4,
  React Router 7
- Production: Caddy, Gunicorn, Docker Compose, Cloudflare in front of one VPS

## Repository layout

```
backend/
  config/          settings split into base, dev, and prod
  apps/core/       profile, social links, contact submissions, health endpoint
  apps/portfolio/  skills, projects, certifications, education, experience, CVs
  requirements/    pinned base, dev, and production dependencies
  Dockerfile       non-root production image
deploy/
  compose.dev.yml  local PostgreSQL 17
docs/              design, ERD, and API contract
.github/           CI
index.html         legacy page, kept until cutover
CNAME              legacy GitHub Pages domain, kept until cutover
```

## Local development

Requirements: Python 3.12+ and PostgreSQL 17. Docker is optional but matches the
production database version.

1. Create the environment file:

   ```bash
   cp .env.example .env
   python -c "import secrets; print(secrets.token_urlsafe(64))"
   ```

   Put the generated value in `DJANGO_SECRET_KEY`.

2. Start PostgreSQL, either with Docker:

   ```bash
   docker compose -f deploy/compose.dev.yml up -d db
   ```

   Or with a local installation:

   ```bash
   sudo -u postgres psql -c "CREATE ROLE portfolio LOGIN PASSWORD 'portfolio';"
   sudo -u postgres createdb -O portfolio portfolio
   ```

3. Install and run the backend:

   ```bash
   python3 -m venv backend/.venv
   source backend/.venv/bin/activate
   pip install -r backend/requirements/dev.txt
   cd backend
   python manage.py migrate
   python manage.py runserver
   ```

4. Check the API:

   ```bash
   curl http://127.0.0.1:8000/api/health/
   # {"status":"ok"}
   ```

   Django Admin is at `http://127.0.0.1:8000/admin/`. Create an account with
   `python manage.py createsuperuser`, then add the profile row before the
   public site can use it.

## Tests

```bash
source backend/.venv/bin/activate
cd backend
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test
```

Tests require a running PostgreSQL instance and permission to create a test
database. SQLite is not supported.

## Documentation

- `docs/design.md` — visual system, architecture, deployment, phases
- `docs/erd.md` — models, constraints, upload validation, admin behaviour
- `docs/api.md` — endpoint contract and error shapes
- `DEVELOPMENT.md` — current status, decisions, verification, and blockers
