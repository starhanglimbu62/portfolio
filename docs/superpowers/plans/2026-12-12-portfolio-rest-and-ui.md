# Portfolio REST API and Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete the approved portfolio as a PostgreSQL-backed Django API with an accessible React SPA and production-ready deployment configuration.

**Architecture:** Keep Django Admin as the only CMS and expose typed JSON endpoints under `/api/`; build a same-origin React 19 SPA in `frontend/` that consumes those endpoints and preserves the existing `index.html` until DNS cutover. Implement backend phases 3-4 before frontend phases 5-6, then add verified content, deployment, and QA without inventing portfolio data.

**Tech Stack:** Python 3.12, Django 5.2, Django REST Framework, PostgreSQL 17, React 19, TypeScript, Vite, Tailwind CSS 4, React Router 7, Docker Compose, Caddy.

**Spec:** `docs/design.md`, `docs/erd.md`, `docs/api.md`, `DEVELOPMENT.md`

## Global Constraints

- Use the exact all-dark palette and typography in `docs/design.md` section 6; no gradients, glows, glass effects, decorative blobs, or fake statistics.
- Use `--bg=#0B0C0F`, `--surface=#111319`, `--surface-raised=#171A21`, `--fg=#E8E6E1`, `--muted=#A6A9B0`, `--accent=#7B93FF`.
- Support 320px mobile through desktop layouts, keyboard navigation, visible focus, and `prefers-reduced-motion`.
- Keep public writes limited to contact; profile, social links, skills, projects, certifications, education, experience, and CVs remain read-only.
- Store no IP address or user agent for contact submissions; throttle contact submissions at 5 per hour per IP.
- Use absolute media URLs returned by the API; never assemble media URLs in the frontend.
- Keep `index.html` and `CNAME` untouched until cutover is requested and deployment verification passes.
- Do not invent project repositories, live URLs, certificates, CV PDFs, screenshots, portrait, email, social URLs, education details, or availability status.

## Review Focus

- Missing profile: the frontend must show an explicit empty state, not fallback fictional content. Covered by Task 6 and the profile API test in Task 1.
- Unknown project category or slug: categories return an empty page and slugs return the contract JSON `404`, never a crash or HTML. Covered by Tasks 1 and 6.
- PDF download: CVs must use attachment headers and remain downloadable even when in-browser preview fails. Covered by Tasks 2 and 8.
- Contact abuse and invalid input: honeypot is ignored, 400 field errors are JSON, and the fifth accepted submission limit returns a documented 429. Covered by Task 3.
- Reduced-motion and mobile navigation: menu focus trap, Escape behavior, route focus, and no motion under the media query must be tested. Covered by Tasks 5 and 7.

---

### Task 1: Add the read-only profile and portfolio API

**Files:**
- Create: `backend/apps/core/serializers.py`
- Create: `backend/apps/portfolio/serializers.py`
- Create: `backend/apps/portfolio/urls.py`
- Create: `backend/apps/portfolio/views.py`
- Create: `backend/apps/core/tests/test_api.py`
- Create: `backend/apps/portfolio/tests/test_api.py`
- Modify: `backend/apps/core/urls.py`
- Modify: `backend/config/urls.py`

**Interfaces:**
- Consumes: the existing `Profile`, `SocialLink`, `SkillCategory`, `Skill`, `ProjectCategory`, `Project`, `ProjectImage`, `Certification`, `Education`, `Experience`, and `CVDocument` models.
- Produces: `GET /api/profile/`, `/api/social-links/`, `/api/skill-categories/`, `/api/project-categories/`, `/api/projects/`, `/api/projects/{slug}/`, `/api/certifications/`, `/api/education/`, `/api/experience/`, and `/api/cvs/`.

- [ ] **Step 1: Write failing API tests for profile, list, detail, filtering, pagination, ordering, and unavailable resources**

Tests must assert:
- anonymous `GET` succeeds for public endpoints;
- missing profile returns `404 {"detail":"Profile is not configured."}`;
- social links include only `is_active=True`, ordered by `order`;
- project list page size is 9, caps `page_size` at 24, filters by exact category slug, and filters `featured=true/false`;
- project list ordering is `order`, `-year`, `title`;
- project detail uses the approved nested image and category shapes;
- unknown project slug returns contract JSON `404`;
- unsafe methods return JSON `405`;
- project and certification list queries do not introduce avoidable N+1 behavior.

- [ ] **Step 2: Run `python manage.py test apps.core.tests.test_api apps.portfolio.tests.test_api` and verify it fails**

Run from `backend/` with PostgreSQL available.

- [ ] **Step 3: Implement DRF serializers and views for every approved read endpoint**

Use `APIView` or `ListAPIView` with `AllowAny`, `authentication_classes=[]`, and JSON pagination. Define exact response field names from `docs/api.md`. Use `select_related()` for project category and `prefetch_related("images")` for project detail. Project list must select `category` and omit gallery data.

- [ ] **Step 4: Add portfolio routes and include them once at `/api/`**

Create `apps.portfolio.urls` and include it after the core routes. Expose no public write viewset or unsafe action.

- [ ] **Step 5: Run the focused API tests and Django checks**

Run: `python manage.py test apps.core.tests.test_api apps.portfolio.tests.test_api && python manage.py check`
Expected: both test modules pass and Django reports no issues.

### Task 2: Add CV download endpoint

**Files:**
- Create: `backend/apps/portfolio/tests/test_cv_download.py`
- Modify: `backend/apps/portfolio/views.py`
- Modify: `backend/apps/portfolio/urls.py`

**Interfaces:**
- Consumes: `CVDocument.file`, `CVDocument.slug`, `CVDocument.is_active`.
- Produces: `GET /api/cvs/{slug}/download/` with `Content-Disposition: attachment`.

- [ ] **Step 1: Write failing tests for active CV download, inactive/missing CV, and media filename headers**

Assert active downloads are 200, inactive and missing downloads are JSON 404, and the response `Content-Disposition` is `attachment; filename="..."`.

- [ ] **Step 2: Run `python manage.py test apps.portfolio.tests.test_cv_download` and verify it fails**

- [ ] **Step 3: Implement `CVDownloadView` and route**

The view must use `CVDocument.objects.filter(is_active=True, slug=slug).first()`, return JSON `404 {"detail":"CV is not available."}` when absent, stream the file as `application/pdf`, and derive the attachment filename from the title and version rather than the uploaded file's original name.

- [ ] **Step 4: Run the CV tests and full read-only API tests**

Run: `python manage.py test apps.portfolio.tests.test_api apps.portfolio.tests.test_cv_download`

### Task 3: Add contact submission and spam protection

**Files:**
- Create: `backend/apps/core/serializers.py` (contact serializer)
- Modify: `backend/apps/core/views.py`
- Modify: `backend/apps/core/urls.py`
- Modify: `backend/apps/core/tests/test_api.py`
- Modify: `backend/config/settings/base.py`

**Interfaces:**
- Produces: `POST /api/contact/`
- Persists: `ContactSubmission(name,email,subject,message,is_read=False)`
- Rejects: values outside the ERD lengths, an unfilled honeypot, and over-limit IP submissions.

- [ ] **Step 1: Write failing tests for success, validation, honeypot, privacy fields, throttle, and method handling**

Assert name 2-120 chars, email valid, subject 3-160 chars, message 20-4000 chars. Assert honeypot `website` must remain blank. Assert exactly 5 accepted submissions in one hour are stored and the sixth returns `429` with DRF's standard `Request was throttled. Expected available in ... seconds.` detail. Assert no IP or user-agent fields exist in the model or response.

- [ ] **Step 2: Run `python manage.py test apps.core.tests.test_api` and verify it fails**

- [ ] **Step 3: Implement `ContactSerializer` and `ContactView`**

Do not use a third-party throttle service. Use DRF scoped throttling keyed to the request IP and a file-based cache at a shared path so all Gunicorn workers on the single VPS use the same rate-limit state. Store only the four approved body fields and return `201 {"detail":"Message received."}`. Email notification remains optional and storage-first.

- [ ] **Step 4: Run contact tests plus health/API tests**

Run: `python manage.py test apps.core.tests`

### Task 4: Scaffold the React application and design system

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/tsconfig.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/src/styles/tokens.css`
- Create: `frontend/src/styles/global.css`
- Create: `frontend/src/lib/api.ts`
- Create: `frontend/src/types/api.ts`
- Create: `frontend/src/hooks/useApi.ts`
- Create: `frontend/src/hooks/useSeo.ts`
- Create: `frontend/src/main.tsx`
- Create: `frontend/src/App.tsx`
- Create: `frontend/index.html`
- Create: `frontend/public/robots.txt`
- Create: `frontend/public/favicon.svg`
- Modify: `.gitignore`

**Interfaces:**
- Produces: `request<T>(path: string, init?: RequestInit): Promise<T>`, `useApi<T>(path: string | null): UseApiResult<T>`, `useSeo(metadata: SeoMetadata): void`, and the seven approved routes.
- Pins: React 19, React Router 7 library mode, Vite, Tailwind CSS 4, and TypeScript.

- [ ] **Step 1: Add failing Vitest tests for API JSON handling, abort behavior, and route metadata**

Test success, JSON `detail` errors, HTTP 404/503, request abort, per-route title/description/canonical, and route 404 metadata.

- [ ] **Step 2: Run `npm test -- --run` and verify it fails because the scaffold does not exist**

- [ ] **Step 3: Create the Vite application and design-system foundations**

Set up Tailwind and the exact token table. Implement a typed `fetch` wrapper with `ApiError`. Implement route shells and `useSeo`. Configure Vite to proxy `/api`, `/media`, and `/admin` to Django.

- [ ] **Step 4: Add frontend scripts and verify build**

Run: `npm run typecheck && npm run lint && npm test -- --run && npm run build`

### Task 5: Add shared layout, navigation, and states

**Files:**
- Create: `frontend/src/components/Header.tsx`
- Create: `frontend/src/components/MobileMenu.tsx`
- Create: `frontend/src/components/Footer.tsx`
- Create: `frontend/src/components/SectionHeading.tsx`
- Create: `frontend/src/components/LoadingState.tsx`
- Create: `frontend/src/components/ErrorState.tsx`
- Create: `frontend/src/components/EmptyState.tsx`
- Create: `frontend/src/components/SocialLinks.tsx`
- Create: `frontend/src/components/icons/*`
- Create: `frontend/src/tests/Header.test.tsx`
- Create: `frontend/src/tests/App.test.tsx`

**Interfaces:**
- Header accepts `profile: Pick<Profile, "display_name"|"availability"> | null`.
- Mobile menu exposes a native button trigger and traps focus while open.
- Footer accepts profile and social link props.

- [ ] **Step 1: Write failing component tests for mobile menu, skip link, route focus, loading/error/empty states, and reduced motion**

Assert Escape closes and returns focus, clicking a route closes it, Tab stays inside while open, route heading receives focus, and CSS reveals define no transform or pulse in `prefers-reduced-motion`.

- [ ] **Step 2: Run the focused tests and verify they fail**

- [ ] **Step 3: Implement the header, menu, footer, section heading, icon, and state components**

Keep a 64px mobile/72px desktop sticky header, solid background, and bottom hairline after 8px. Implement only native text controls and accessible local SVG icons.

- [ ] **Step 4: Run component tests and production build**

Run: `npm test -- --run && npm run build`

### Task 6: Implement Home, About, and 404 routes

**Files:**
- Create: `frontend/src/pages/HomePage.tsx`
- Create: `frontend/src/pages/AboutPage.tsx`
- Create: `frontend/src/pages/NotFoundPage.tsx`
- Create: `frontend/src/components/ProjectIndex.tsx`
- Create: `frontend/src/components/Timeline.tsx`
- Create: `frontend/src/pages/*.test.tsx`

**Interfaces:**
- Home consumes `/api/profile/`, `/api/projects/?featured=true&page_size=9`, `/api/skill-categories/`, and `/api/social-links/`.
- About consumes profile, skills, education, and experience.
- 404 renders for unmatched React routes.

- [ ] **Step 1: Write failing tests for Home copy, featured project links, missing profile, About empty states, and 404**

Do not assert invented copy or assets. Assert that verified API fields render and missing profile data uses `EmptyState`.

- [ ] **Step 2: Run page tests and verify they fail**

- [ ] **Step 3: Implement the three routes**

Home is hero, selected work index, about teaser, and contact footer. About uses a bio, philosophy, focus, career interests, skills, and timeline for education/experience.

- [ ] **Step 4: Run page tests and Lighthouse on desktop/mobile if a browser is available**

### Task 7: Implement project index and detail routes

**Files:**
- Create: `frontend/src/pages/ProjectsPage.tsx`
- Create: `frontend/src/pages/ProjectDetailPage.tsx`
- Create: `frontend/src/components/ProjectCard.tsx`
- Create: `frontend/src/components/CategoryFilter.tsx`
- Create: `frontend/src/pages/projects.test.tsx`

**Interfaces:**
- Projects consumes `/api/project-categories/` and `/api/projects/?category=<slug>&page=<n>`.
- Detail consumes `/api/projects/{slug}/`.
- Entire project rows/cards are links.

- [ ] **Step 1: Write failing tests for category filters, pagination, unknown category, detail sections, repository/live links, and unknown slug**

Unknown category renders an empty page. Unknown slug renders the approved JSON-aware 404 page. Blank repository/live URLs do not render a button.

- [ ] **Step 2: Run project tests and verify they fail**

- [ ] **Step 3: Implement project routes and components**

Use 12-column desktop layout, project cards/rows with real API fields only, and previous/next navigation from the list order if the API contract supplies adjacent slugs or derive deterministic adjacent entries by paginating the project index.

- [ ] **Step 4: Run project tests and all frontend tests**

### Task 8: Implement certifications and CV center

**Files:**
- Create: `frontend/src/pages/CertificationsPage.tsx`
- Create: `frontend/src/pages/CvPage.tsx`
- Create: `frontend/src/components/CertificateCard.tsx`
- Create: `frontend/src/components/CvCard.tsx`
- Create: `frontend/src/components/PdfDialog.tsx`
- Create: `frontend/src/pages/certifications-cv.test.tsx`

**Interfaces:**
- Certifications consumes `/api/certifications/`.
- CV center consumes `/api/cvs/`.
- CV preview uses native `<dialog>` and `<object>`; download always points to `/api/cvs/{slug}/download/`.

- [ ] **Step 1: Write failing tests for certificates, verification URLs, native dialog focus return, CV preview, and download fallback**

- [ ] **Step 2: Run tests and verify they fail**

- [ ] **Step 3: Implement the routes and components**

Hide verification or file actions when their URLs/files are blank. Use no fake certificate or CV entries.

- [ ] **Step 4: Run the test suite and keyboard test with a real browser**

### Task 9: Implement contact form and success states

**Files:**
- Create: `frontend/src/pages/ContactPage.tsx`
- Create: `frontend/src/components/ContactForm.tsx`
- Create: `frontend/src/pages/contact.test.tsx`

**Interfaces:**
- POST `/api/contact/` fields: `name`, `email`, `subject`, `message`, `website`.
- Renders field-keyed `400` errors and one 429 throttle message.

- [ ] **Step 1: Write failing tests for labels, validation, honeypot, pending disable, success, field errors, and throttle**

- [ ] **Step 2: Run tests and verify they fail**

- [ ] **Step 3: Implement contact form**

Use visible labels, `aria-invalid`, `aria-describedby`, and no IP/user-agent collection. A storage success is not represented as an email success.

- [ ] **Step 4: Run contact and complete frontend tests**

### Task 10: Add real content and assets without inventing claims

**Files:**
- Create: `backend/apps/portfolio/fixtures/` only if actual verified fixture data is supplied
- Modify: `DEVELOPMENT.md`
- Modify: `README.md`
- Add: actual files only under `frontend/public/` or Django media storage when supplied

**Interfaces:**
- Requires user-provided profile text, project/repository mapping, CV PDFs, certificate files, issue dates, education/experience details, email, social URLs, availability, and screenshots.

- [ ] **Step 1: Produce a content checklist mapped to every API field**

For each project and certificate, record source/repository/verification URL and mark missing fields as blocked.

- [ ] **Step 2: Use Django Admin to enter only verified content**

Do not commit secrets, private PDFs, or placeholder personas. Keep generated seed files out unless all values are supplied and verified.

- [ ] **Step 3: Run smoke tests against a populated local database**

Verify every project detail reachable, every CV downloads, every certificate file/URL is real, and no empty/placeholder copy remains.

- [ ] **Step 4: Update status documentation**

Mark Phase 7 complete only after source review and record remaining blockers explicitly.

### Task 11: Add production frontend/deployment configuration

**Files:**
- Create: `frontend/package-lock.json`
- Create: `deploy/Caddyfile`
- Create: `deploy/Dockerfile.frontend`
- Create: `deploy/compose.prod.yml`
- Modify: `deploy/compose.dev.yml`
- Modify: `backend/Dockerfile`
- Modify: `.gitignore`
- Modify: `README.md`
- Modify: `DEVELOPMENT.md`

**Interfaces:**
- Caddy serves `frontend/dist` at `/`, proxies `/api/*`, `/admin/*`, `/media/*`, and `/static/*` to Django/Gunicorn.
- React Router uses SPA fallback for unmatched routes.
- PostgreSQL and media use persistent Docker volumes.

- [ ] **Step 1: Write a deployment smoke test/checklist**

Include HTTPS, SPA fallback, API, admin, media persistence, container restart, database restore, and security headers.

- [ ] **Step 2: Create Caddy, frontend build, and production Compose configuration**

Use separate frontend build stage and non-root Django runtime. Fail production startup on missing secrets as already required.

- [ ] **Step 3: Build the production images locally**

Run the smallest production build/compose validation available; do not claim success until smoke output exists.

- [ ] **Step 4: Test clean restart and uploaded-media persistence**

Verify a container restart preserves media and that database/media restore procedures are documented.

### Task 12: Complete accessibility, SEO, performance, and security QA

**Files:**
- Modify: all frontend route and component files as findings require
- Modify: `frontend/index.html`
- Modify: `frontend/public/robots.txt`
- Modify: `DEVELOPMENT.md`
- Modify: `docs/design.md` only if a verified intentional change is approved

**Interfaces:**
- Base metadata: title, description, canonical, OG tags in `frontend/index.html`.
- Per-route metadata: title, description, canonical, and project OG tags via `useSeo`.
- Sitemap: `/sitemap.xml` via Django.
- Robots: static file points to `https://starhanglimbu.com.np/sitemap.xml`.

- [ ] **Step 1: Add Django sitemap tests and implementation**

Add `/sitemap.xml` and `/robots.txt` coverage. Include project detail URLs only for real projects.

- [ ] **Step 2: Run backend tests, frontend tests, typecheck, lint, and build**

Run all repository standard checks. Fix only failures tied to this implementation.

- [ ] **Step 3: Audit with Lighthouse and keyboard/screen-reader manual pass**

Test Home, Projects, detail, CV, and Contact at desktop and mobile sizes. Verify WCAG 2.2 AA contrast, target sizes, focus, and reduced motion.

- [ ] **Step 4: Run deployment smoke tests and restore drill**

Do not remove `index.html` or `CNAME` until DNS cutover and the new origin pass HTTPS/API/media smoke tests.
