# Portfolio

Personal developer portfolio for **Star Hang Songmi Limbu**.

## Current deployment

The selected production target is a Render Static Site built from the React
frontend. It publishes `frontend/dist` and uses an SPA rewrite to serve
`index.html` for client-side routes. The Render Blueprint is in `render.yaml`;
owner-only Render and Cloudflare setup, domain verification, TLS, redirects,
and cutover checks are documented in
[`docs/render-static-deployment.md`](docs/render-static-deployment.md).

The former VPS/Django production design is superseded. The Django backend,
models, API contract, and related docs remain in this repository as source and
development reference only; they are not built or deployed with the static
site. No Render credentials or DNS changes are handled by this repository.

The root `index.html` is a legacy GitHub Pages file. The root `CNAME` was
removed at the owner's request to allow publishing without asserting the old
Pages custom domain. No DNS records were changed. Keep the existing Pages
deployment and DNS rollback path until the Render custom domain, TLS, route
fallback, and redirects are verified.

## Stack and repository layout

- Frontend: React 19, TypeScript, Vite 8, React Router 7, Tailwind CSS 4.
- Selected hosting: Render Static Site; Cloudflare remains the DNS provider.
- Backend reference only: Django 5.2, Django REST Framework, PostgreSQL.

```text
frontend/          Static React application and local portfolio data
render.yaml        Render Static Site Blueprint (frontend/dist + SPA rewrite)
backend/           Retained Django source; not part of the production deploy
deploy/            Local backend development setup
docs/
  render-static-deployment.md  Owner-run Render and domain cutover guide
  design.md                   Original design, with superseded backend deployment marked
  api.md, erd.md              Backend source reference
index.html                    Legacy GitHub Pages file; retain until cutover
```

## Frontend development

Requirements: Node.js and npm.

```bash
cd frontend
npm ci
npm run dev
```

Run the frontend checks and production build with:

```bash
cd frontend
npm test -- --run
npm run lint
npm run typecheck
npm run build
```

## Backend source reference (not deployed)

The following instructions are for local work on the retained Django source;
they do not describe the selected production deployment. Requirements:
Python 3.12+ and PostgreSQL 17 (Docker is optional).

1. Create a local environment file and a development-only secret:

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

3. Install and run the backend source:

   ```bash
   python3 -m venv backend/.venv
   source backend/.venv/bin/activate
   pip install -r backend/requirements/dev.txt
   cd backend
   python manage.py migrate
   python manage.py runserver
   ```

   Django Admin is at `http://127.0.0.1:8000/admin/`; create an account with
   `python manage.py createsuperuser`.

4. Run its local checks (requires PostgreSQL and permission to create a test
   database):

   ```bash
   python manage.py check
   python manage.py makemigrations --check --dry-run
   python manage.py test
   ```

## Documentation

- `DEVELOPMENT.md` — current static deployment status and backend source log
- `docs/render-static-deployment.md` — exact Render setup and owner-run cutover
- `docs/design.md` — original design with superseded deployment marked
- `docs/erd.md`, `docs/api.md` — retained backend source reference
