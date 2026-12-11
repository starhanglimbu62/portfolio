# Development Log

Project: Personal developer portfolio
Owner: Star Hang Songmi Limbu
Repository: https://github.com/starhanglimbu62/portfolio
Domain: https://starhanglimbu.com.np
Current phase: 2 complete, awaiting review
Last updated: 2026-12-11

## Status

| Phase | Scope | Status |
|---|---|---|
| 0 | Design, ERD, API contract, this log | Complete and approved |
| 1 | Django skeleton, environment, PostgreSQL, health endpoint, CI | Complete and approved |
| 2 | Models, admin, migrations, upload validators | Complete, awaiting review |
| 3 | Read-only public API | Not started |
| 4 | Contact endpoint and spam protection | Not started |
| 5 | Frontend foundation and design system | Not started |
| 6 | Pages | Not started |
| 7 | Real content and assets | Not started |
| 8 | Production deployment and cutover | Not started |
| 9 | QA, accessibility, performance, security | Not started |

## Phase 1 deliverables

| File | Purpose |
|---|---|
| `backend/manage.py` | Management entry point; development settings by default |
| `backend/config/settings/base.py` | Shared apps, middleware, database, DRF, logging, upload ceilings |
| `backend/config/settings/dev.py` | Debug, local `.env` loading, development hosts |
| `backend/config/settings/prod.py` | Fail-closed production configuration and HTTPS settings |
| `backend/config/env.py` | Dependency-free `.env` loader, typing helpers, `DATABASE_URL` parser |
| `backend/config/urls.py` | Admin, `/api/`, media in debug only |
| `backend/config/wsgi.py`, `asgi.py` | Production entry points |
| `backend/apps/core/` | Health endpoint and tests |
| `backend/requirements/` | Pinned base, dev, and production dependencies |
| `backend/Dockerfile` | Python 3.12 slim, non-root user, Gunicorn |
| `backend/.dockerignore` | Keeps secrets and local artifacts out of the image |
| `deploy/compose.dev.yml` | PostgreSQL 17 bound to loopback with a healthcheck |
| `.github/workflows/ci.yml` | PostgreSQL 17 service, checks, production config check, tests |
| `.env.example` | Documented development variables, no secrets |
| `.gitignore` | Environment files, Python, Django artifacts, and future frontend output |
| `README.md` | Setup and test instructions |

No serializers, public content endpoints, or frontend files exist yet.

## Phase 2 deliverables

| File | Purpose |
|---|---|
| `backend/apps/core/models.py` | `Profile` singleton, `SocialLink`, and `ContactSubmission` |
| `backend/apps/core/admin.py` | Core admin: singleton safeguards, editable ordering, contact actions |
| `backend/apps/core/validators.py` | Model-level image, PDF, and certificate upload validation |
| `backend/apps/core/migrations/0001_initial.py` | Initial core schema |
| `backend/apps/portfolio/models.py` | Skills, projects, certifications, education, experience, and CVs |
| `backend/apps/portfolio/admin.py` | Portfolio admin with search, filters, inlines, and editable ordering |
| `backend/apps/portfolio/utils.py` | Unique slug generation and JSON string-list cleaning |
| `backend/apps/portfolio/migrations/0001_initial.py` | Initial portfolio schema |
| `backend/apps/core/tests/` | Model, validator, and admin tests |
| `backend/apps/portfolio/tests/` | Model and admin tests |
| `backend/tests/helpers.py` | Shared test media root and object factories |
| `backend/requirements/base.txt` | Added `Pillow==13.0.0` for image inspection |
| `backend/config/settings/base.py` | Registered `apps.portfolio` |
| `backend/config/urls.py` | Admin site labels and media serving in debug |

No fixture file or seed command exists. Content will be entered only through
Django Admin from verified sources in Phase 7.

## Implementation notes

### Settings

- `manage.py` defaults to `config.settings.dev`; WSGI and ASGI default to
  `config.settings.prod`.
- `base.py` contains only environment-neutral configuration.
- `dev.py` loads `<repo>/.env` with real environment variables taking
  precedence, then supplies safe development defaults.
- `prod.py` requires `DATABASE_URL`, `DJANGO_SECRET_KEY` of at least 50
  characters, and explicit `DJANGO_ALLOWED_HOSTS` with no wildcard. Any HTTPS
  entry in `DJANGO_CSRF_TRUSTED_ORIGINS` is validated.
- Production enables HSTS for one year, preload, subdomains, HTTPS redirects,
  secure cookies, and `X-Forwarded-Proto` handling behind Caddy.
- `TIME_ZONE` is `Asia/Kathmandu` with UTC storage (`USE_TZ=True`).
- Upload ceilings are set to 6 MB in preparation for Phase 2. Model-level file
  validation is not implemented yet.

### Environment handling

- No `python-dotenv`, `django-environ`, or `dj-database-url`. The replacements
  are about 120 lines in `config/env.py` and are tested.
- `DATABASE_URL` supports both TCP and Unix sockets, percent-encoded
  credentials, and `sslmode`, `connect_timeout`, and `application_name`.
- Connections use `CONN_MAX_AGE=60` and health checks.
- The loader ignores comments and blank lines, supports `export` and quoted
  values, and never overrides variables already present in the environment.

### API foundation

- DRF is configured with JSON-only rendering and parsing. This removes the
  browsable API from the public surface and keeps error responses JSON.
- `/api/health/` runs `SELECT 1`, returns `200 {"status":"ok"}`, or
  `503 {"status":"unavailable"}` with `Cache-Control: no-store`.
- Writes to the health endpoint return JSON `405`, not an HTML error page.
- The health view does not require authentication or session state.

### Packaging and deployment groundwork

- `backend/Dockerfile` installs only production requirements and runs as an
  unprivileged `app` user.
- The development Compose file exposes PostgreSQL on `127.0.0.1` only and
  persists data in a named volume.
- CI uses PostgreSQL 17, runs Django checks, detects missing migrations, runs a
  production `check --deploy`, then runs the test suite.
- The legacy `index.html` and `CNAME` remain in place so the domain stays live
  until Phase 8.

### Content models

- `core.Profile` is a singleton. `save()` forces `pk=1`, and a database
  `CheckConstraint` rejects any other primary key. Admin disables adding once
  the row exists and disables deletion.
- `core.SocialLink` is an ordered, activatable list. `core.ContactSubmission`
  stores only name, email, subject, message, read state, and creation time. It
  does not store IP addresses or user agents.
- `portfolio` contains nine models: `SkillCategory`, `Skill`,
  `ProjectCategory`, `Project`, `ProjectImage`, `Certification`, `Education`,
  `Experience`, and `CVDocument`.
- Categories use `PROTECT`; project gallery images use `CASCADE`. A skill name
  is unique inside its category. Categories and projects use explicit `order`
  fields and deterministic `Meta.ordering`; no drag-and-drop dependency was
  added.
- Project `features` and `tech_stack`, and experience `highlights`, are JSON
  string lists. They are trimmed, reject empty strings and duplicates, and are
  capped at 12, 20, and 8 items respectively. Technology is display metadata,
  so there is no tag join table.
- Slugs are generated from names or titles on first save. Collisions receive a
  numeric suffix. Existing slugs survive later title changes. Admin uses
  `prepopulated_fields` but leaves the slug editable.
- Date rules are enforced in `clean()`: end dates cannot precede start dates,
  current education and experience entries cannot have end dates, and a
  certification expiry cannot precede its issue date.
- The project year must be between 2000 and the next calendar year. No
  proficiency, percentage, score, or rating field exists.

### Upload validation

- `Pillow==13.0.0` is the only new runtime dependency. It verifies image bytes
  and dimensions; it is not used for resizing or thumbnails in production.
- Images allow JPG, PNG, and WebP only. Validation checks extension, declared
  content type, Pillow verification, and a maximum of 6000 pixels per side.
  SVG is rejected.
- Limits: portrait 2 MB, project cover and gallery images 3 MB, certificate
  files 5 MB, CV PDFs 5 MB. Django's request and in-memory upload ceilings remain
  6 MB.
- CV and certificate PDFs are checked for a `.pdf` extension,
  `application/pdf` content type, size, and the `%PDF-` header.
- Validators run at the model layer, so replacing the admin form does not
  bypass them. File handles are rewound after inspection. Default storage
  renames colliding upload paths instead of overwriting another record's file.

### Admin

- All eleven models are registered. Search fields, filters, `date_hierarchy`,
  editable `order` columns, and read-only timestamps follow `docs/erd.md`.
- `ProjectAdmin` embeds `ProjectImageInline` as a tabular inline with an image
  preview, alt text, caption, and ordering. `ProjectImage` has no separate
  standalone admin entry.
- `ProfileAdmin` is a singleton. `ContactSubmissionAdmin` blocks manual adds,
  makes every captured field read-only, and provides mark-read and mark-unread
  actions.
- Certification and CV changelists link directly to the uploaded file.
- Admin pages were rendered against a temporary superuser: 26 changelist and
  add pages returned `200` or the expected `403` for the blocked profile add.
  The smoke user and placeholder profile were deleted afterwards.

### Migrations

- `core.0001_initial` creates `Profile`, `SocialLink`, and
  `ContactSubmission`.
- `portfolio.0001_initial` creates the nine portfolio models, their indexes,
  the skill uniqueness constraint, and the profile singleton constraint.
- `makemigrations --check --dry-run` reports no drift.

## Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-11 | All-dark visual direction | Chosen by Star. Layered near-black surfaces, off-white text, one accessible blue accent. |
| 2026-12-11 | TypeScript frontend | Chosen by Star. Types mirror the API contract. |
| 2026-12-11 | Repository renamed from `sorrybebe` to `portfolio` | Recruiter-facing name. GitHub redirects the old URL. |
| 2026-12-11 | Single origin: Caddy serves the SPA and proxies `/api`, `/admin`, `/media` | Removes CORS entirely. Development uses a Vite proxy later. |
| 2026-12-11 | No JWT, no public write API | One editor. Django Admin is the CMS. Fewer endpoints and no token handling. |
| 2026-12-11 | No Redis, Celery, S3, CDN, or image resizing service | Traffic and file volume do not justify them. Media lives on a Docker volume. |
| 2026-12-11 | No `django-cors-headers`, no Axios, no state library, no icon package | Same-origin deployment, typed `fetch`, local hooks, local SVGs. |
| 2026-12-11 | Django 5.2 LTS, React 19, React Router 7, Tailwind 4, Vite, Node 22 LTS in deployment | Stable versions, pinned at scaffold time. Local Node is 24; production uses 22 LTS. |
| 2026-12-11 | Keep `index.html` and `CNAME` until cutover | Deleting them now would make the live domain return 404 during the build. |
| 2026-12-11 | Cloudflare stays in front of the domain | It already proxies DNS. At cutover use an Origin Certificate and Full (strict) SSL. |
| 2026-12-11 | Small custom `.env` loader instead of `python-dotenv` | The format needed is trivial, and the loader is tested. One dependency fewer. |
| 2026-12-11 | Custom `DATABASE_URL` parser instead of `dj-database-url` | Supports the Unix socket needed by local verification and exposes only the options used here. |
| 2026-12-11 | JSON-only DRF renderers and parsers in v1 | The public API is JSON; the browsable API adds an HTML surface and unnecessary renderer dependencies. |
| 2026-12-11 | Fail-closed production settings | A missing database URL, weak secret, or wildcard host stops startup with a clear error instead of running insecurely. |
| 2026-12-11 | Pinned exact dependency versions | Reproducible builds across local, CI, and production. |
| 2026-12-11 | `Pillow` for image validation | Verifies real image bytes and dimensions without adding a storage or resizing service. |
| 2026-12-11 | Profile singleton enforced in the database | Admin rules alone would not protect against scripts or future endpoints. |
| 2026-12-11 | Project technology and features stay JSON lists | They are display metadata, not filterable entities; this avoids an unnecessary tag join table. |
| 2026-12-11 | No `ProjectImage` standalone admin | Gallery images only make sense inside their project; the inline keeps the relationship explicit. |
| 2026-12-11 | No proficiency or rating fields | The source data does not support scores, percentages, or skill levels. |

## Repository operations

- Renamed the GitHub repository to `starhanglimbu62/portfolio`.
- Updated the local `origin` remote to
  `https://github.com/starhanglimbu62/portfolio.git`.
- Verified GitHub Pages still reports the `starhanglimbu.com.np` custom domain.
- Left `index.html` and `CNAME` untouched.
- Phase 0 and Phase 1 changes are uncommitted for review. The CI workflow has
  not run on GitHub yet because nothing was pushed.

Note: `https://starhanglimbu.com.np/` returns a Cloudflare bot challenge to
command-line clients (`cf-mitigated: challenge`). That is expected for `curl`
and is not evidence that the site is down. Verify in a browser before cutover.

## Environment audit

| Tool | Status |
|---|---|
| Python | 3.12.3 installed |
| Node.js | 24.17.0 installed; frontend starts in Phase 5 |
| npm | 11.13.0 installed |
| Git | Available |
| GitHub CLI | Authenticated as `starhanglimbu62` |
| Docker | Not installed |
| Docker Compose | Not installed |
| System PostgreSQL | Not installed |
| `sudo` | Requires a password |
| Backend virtualenv | `backend/.venv`, gitignored, dependencies installed |
| Local test database | PostgreSQL 16.2 via a temporary user-space server |

Phase 1 was verified locally with PostgreSQL 16.2 because Docker and system
PostgreSQL are absent. The temporary server lives under `/tmp/opencode` and is
not a project dependency. Production and CI target PostgreSQL 17. No
PostgreSQL 17-only feature is used.

Installing Docker is still recommended for parity:

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker "$USER"
```

Log out and back in afterwards.

## Verification

| Check | Command | Result |
|---|---|---|
| Django configuration | `python manage.py check` | 0 issues |
| Migration drift | `python manage.py makemigrations --check --dry-run` | No changes detected |
| Migrations | `python manage.py migrate` | `core.0001` and `portfolio.0001` applied |
| Test suite | `python manage.py test --verbosity 2` | 100 tests, all passed |
| Database engine | Test asserts `connection.vendor == "postgresql"` | Passed |
| Live server | `runserver` then `GET /api/health/` | `200 {"status":"ok"}` |
| Write rejection | `POST /api/health/` | `405` JSON detail |
| Database failure | Mocked `DatabaseError` | `503 {"status":"unavailable"}` |
| Production deploy check | `manage.py check --deploy --settings=config.settings.prod` | 0 issues |
| Missing production secret | `manage.py check --settings=config.settings.prod` | Clear `ImproperlyConfigured` |
| Short production secret | Same | Rejected below 50 characters |
| Wildcard host | Production settings | Rejected |
| Missing allowed hosts | Production settings | Rejected |
| Admin page rendering | Test client GET over 13 registered models | 26 changelist/add pages, no failures |
| Upload validation | Validator tests for images, PDFs, certificates | Passing |
| Constraint tests | Singleton, uniqueness, `PROTECT`, `CASCADE`, date rules | Passing |

The 100 tests cover the health endpoint, PostgreSQL requirement, database
failure handling, environment parsing, upload validators, every content model,
slug collisions, JSON-list cleaning, ordering, date constraints, admin
registration, singleton guards, contact actions, slugs, and file links.

## Open content questions

These block Phase 7 and parts of Phase 6. They do not block Phases 3-5.

### Project mapping

Public repositories found:

| Project | Candidate repository | Issue |
|---|---|---|
| IdentityAI | `indentity_ai` | Repository name is misspelled. Confirm this is the project. |
| Legal Document RAG | `Rag_Model_Pdf`, `interview-rag-project`, or `rag_services` | No legal-document repository is identifiable. `interview-rag-project` is an interview RAG backend. `Rag_Model_Pdf` is a generic Azure OpenAI PDF RAG app. |
| Book API | Not found | No repository matching DRF, JWT, throttling, Redis, Docker, CI. `PractiseAPI` has no README. |
| Hungry Ho | `hungry-ho` | README says Django 5.2, DRF, Tailwind, AI emotion detection, PWA. Star's brief says React. The actual frontend must be verified before claiming React. |
| Jogging Tracker | `jogging_track` | Matches Django, Vue, JWT, roles. |
| KAVACH | `chitthiai` | README describes ChitthiAI phishing detection for Nepali students. Confirm this is KAVACH, and confirm FastAPI. |
| ArthIQ | `arthiq` | README matches FastAPI, Random Forest, SQLite, Plotly. GitHub's primary-language badge says HTML because of the static frontend; verify before publishing. |

Confirm each mapping and make the repositories public or provide access.
Project copy will be written from the actual code and README, then reviewed by
Star.

### Required assets

- Four real CV PDFs: Master, Backend, Full-Stack, AI/ML. Each needs a version,
  target role, description, and last-updated date.
- Nine certificate files or PDFs, plus issue dates, expiry dates where
  applicable, and verification URLs only where Star actually holds them.
- Project screenshots with alt text.
- Education dates and exact degree title.
- Experience, internship, training, and activity entries. If none, the section
  stays hidden. No employment history will be invented.
- Public email address, LinkedIn URL, location wording, availability wording.
- Optional professional portrait.

### Design references

The two images attached in chat could not be read by the model. The live
reference URL is the source of truth. If the images contain requirements that
differ from `dennissnellenberg.com` or from the written brief, describe them in
text.

## Known issues and risks

| Issue | Impact | Mitigation |
|---|---|---|
| Docker and system PostgreSQL absent | Compose and PostgreSQL 17 were not executed locally | Verified on PostgreSQL 16.2; CI uses PostgreSQL 17 |
| CI not yet run on GitHub | Workflow syntax is unverified by GitHub | First push will run it; inspect the result before Phase 2 is considered closed |
| CI production check needs to stay green | A settings change could break deployability | The workflow runs `check --deploy` with production settings |
| SPA metadata not seen by non-JS crawlers | Lower SEO for project pages | Per-route meta, sitemap, prerender later if needed |
| PDF preview unreliable on iOS | Recruiters may not see inline preview | Always show a download button |
| Single VPS, no redundancy | Downtime if the host fails | Tested backups and restore drill in Phase 8 |
| Contact email depends on SMTP | Notification may fail | Store the message first; admin inbox is authoritative |
| Cloudflare proxy + origin certificate | TLS misconfiguration at cutover | Use an Origin Certificate and Full (strict), test before DNS switch |
| GitHub Pages still active | Old page served until cutover | Disable Pages only after the new stack passes smoke tests |
| No public content API yet | The frontend cannot fetch content | Phase 3 |

## Next phase requirements

Phase 3 starts after Phase 2 is approved. Docker is not strictly required for
tests because a PostgreSQL server is already available, but installing it is
recommended for production parity.

Phase 3 scope:

- Add read-only serializers for profile, social links, skills, projects,
  certifications, education, experience, and CV metadata.
- Expose the endpoints and response shapes in `docs/api.md`.
- Use `select_related` and `prefetch_related` to avoid query-per-row reads.
- Hide inactive CVs and inactive social links from every public response.
- Keep project gallery images, features, and tech stack nested in project
  detail responses; keep list responses narrow.
- Add serializer and endpoint tests for ordering, inactive filtering, 404s,
  query counts, and JSON-only responses.
- Stop before the contact submission endpoint and before frontend work.

## Useful commands

```bash
# Database
docker compose -f deploy/compose.dev.yml up -d db

# Backend
source backend/.venv/bin/activate
cd backend
python manage.py migrate
python manage.py runserver
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test

# Production configuration check
DJANGO_SETTINGS_MODULE=config.settings.prod \
DJANGO_SECRET_KEY='replace-with-at-least-50-characters' \
DJANGO_ALLOWED_HOSTS='starhanglimbu.com.np' \
DATABASE_URL='postgresql://portfolio:portfolio@127.0.0.1:5432/portfolio' \
python manage.py check --deploy
```

## Change log

- 2026-12-11: Phase 0 documents created. Repository renamed. Remote updated.
  Environment audit completed. Project repository mapping partially resolved.
- 2026-12-11: Phase 1 complete. Django skeleton, dependency-free environment
  handling, PostgreSQL configuration, health endpoint, Dockerfile, development
  Compose file, CI workflow, README, and 16 passing tests. Local verification
  used PostgreSQL 16.2 because Docker is unavailable.
- 2026-12-11: Phase 2 complete. Eleven content models, admin configuration,
  upload validators, initial migrations, Pillow dependency, and 100 passing
  tests. No fixture or invented content was added.
