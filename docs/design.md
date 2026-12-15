# Portfolio Design and Architecture

Status: Approved as the original design; its backend runtime and VPS deployment
are superseded by the selected static deployment below.
Owner: Star Hang Songmi Limbu
Repository: `starhanglimbu62/portfolio`
Domain: `starhanglimbu.com.np`
Date: 2026-12-11

## Current deployment decision

This document records the original Django-backed design. The selected
production site is now a Render Static Site built from `frontend/`, publishing
`dist/` with an SPA rewrite. It uses version-controlled frontend data and does
not deploy Django, PostgreSQL, a contact API, or backend media storage. The
backend source, `docs/api.md`, and `docs/erd.md` remain available for local
development and reference only.

Current frontend refinements keep the static architecture: the primary identity
is Software Engineer with backend, full-stack, and applied-AI focus areas;
project pages document objective, contribution, architecture, challenges,
decisions, and status; and the contact form opens a prefilled email draft
without storing form data on the site.

Render account authorization, Cloudflare DNS edits, custom-domain verification,
TLS, redirects, and final cutover are owner-only actions. The root `CNAME` was
removed at the owner's request; the root `index.html`, existing Pages
deployment, and DNS remain until those checks pass. See
[`render-static-deployment.md`](render-static-deployment.md) for the current
owner-run procedure. The old VPS steps later in this document are historical
only and must not be used for the selected deployment.

## 1. Intent

Build a personal developer portfolio that lets a recruiter:

1. Understand who Star is within 10 seconds.
2. Identify the strongest technical areas within 30 seconds.
3. Inspect real project work, including architecture and contribution.
4. Review certifications and verify them where a verification URL exists.
5. Download a master CV or a role-specific CV.
6. Contact Star without friction.

The site is also a demonstration of engineering judgement. The code, the admin
model, the API design, and the deployment should be defensible in an interview.

## 2. Audience and success criteria

Primary audience: technical recruiters, engineering managers, and hiring teams
for backend, full-stack, and AI/ML roles.

Success criteria:

- Home page answers "who, what, and how to act" without scrolling on a laptop.
- A recruiter can reach a project detail page in one click from the home page.
- Every project claim is traceable to a repository or to information Star supplied.
- The CV center makes role-specific PDFs obvious and fast to download.
- Contact works on mobile, validates input, and never exposes credentials.
- The site is usable with a keyboard, a screen reader, and reduced motion enabled.

## 3. Goals, non-goals, anti-goals

### Original goals (backend deployment superseded)

- Minimal, professional, all-dark editorial design.
- PostgreSQL-backed content managed entirely through Django Admin.
- Public read-only REST API consumed by a React SPA.
- Real PDFs and certificate files, not placeholders.
- Production deployment on a single VPS with HTTPS, backups, and media persistence.
- Maintainable code that Star can explain line by line.

### Original non-goals

- No user accounts, comments, likes, or newsletter.
- No blog engine, CMS beyond Django Admin, or WYSIWYG editor.
- No analytics dashboard inside the site.
- No i18n, dark/light toggle, or theme switcher.
- No client-side admin panel.
- No search feature for seven projects; category filters are enough.

### Anti-goals

- Fake statistics, invented users, invented deployment status, or unverified credentials.
- Skill percentage bars or proficiency scores.
- Generic three-column icon cards, glassmorphism, gradient meshes, or decorative blobs.
- Scroll hijacking, custom cursors, magnetic buttons, or a preloader.
- Adding libraries that the site does not measurably need.

## 4. Original constraints (historical)

- Fixed stack: Python, Django, Django REST Framework, PostgreSQL, React,
  TypeScript, Tailwind CSS, React Router, REST/JSON.
- Single VPS hosts both frontend and backend on one domain.
- Content must be editable without touching source code.
- Real files only. No generated CV content, no invented certificate details.
- The existing `index.html` stays live until DNS cutover so the domain does not
  return 404 during development.
- The two reference images supplied in chat were unreadable by the model. The
  live reference URL is the visual source of truth until Star describes a
  material difference.

## 5. Reference study

Reference: `https://dennissnellenberg.com/` (home page and stylesheet reviewed).

Observed system:

- Palette: near-black `#1C1D20`, white, muted `#999D9E`, accent `#455CE9`.
  Hairline rules at roughly 18% opacity instead of bordered cards.
- Type: Neue Montreal. Body 16-19px at 1.6 line-height. Display up to `8em`.
  Hero name `15vw`. Micro labels `0.6em`, uppercase, `0.05em` tracking.
- Spacing: section padding `clamp(5em, 21vh, 12em)`, container padding
  `clamp(2.5em, 8vw, 8em)`, max width `100em`.
- Layout: dark hero and footer, light content between. 70/30 intro split.
  Project index rows with name, role, and year. Hover dims sibling rows.
- Motion: GSAP, Locomotive smooth scroll, Barba transitions, cursor-following
  images, magnetic buttons, a multilingual preloader.
- Content: very short copy. No statistics, no skill bars, no badge wall.
  The footer is the contact section, with a large invitation CTA.

Borrowed:

- Oversized name as the identity anchor.
- Hairline rules and generous whitespace instead of card chrome.
- One accent color, used only for interaction.
- Index-style project listing with clear metadata.
- Micro labels for metadata and a large contact footer.
- Restraint: few words, no filler.

Rejected, with reasons:

| Reference pattern | Why rejected |
|---|---|
| Multilingual preloader | Blocks content, costs JS, no user value. |
| Custom cursor and magnetic buttons | Fails touch and keyboard users, adds JS. |
| Hover-only floating project images | Content inaccessible on touch; duplicates the project list. |
| Smooth-scroll hijacking | Breaks native scrolling and accessibility. |
| Barba page transitions | Unnecessary with React Router; adds failure modes. |
| 15vw nowrap hero name | Overflows at 320px. We use a clamped, wrapping scale. |
| 50% opacity small labels | Fails contrast for small text. We use a muted color at AA. |
| Photographic hero | No verified portrait was supplied. Typography carries the hero. |

## 6. Design direction

Chosen: all-dark. Option A (ink/paper hybrid) was recommended, but Star chose a
single dark surface. The system below keeps long-form reading comfortable and
avoids the "black background with neon glow" cliché.

### 6.1 Tokens

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0B0C0F` | Page background |
| `--surface` | `#111319` | Cards, dialogs, inset panels |
| `--surface-raised` | `#171A21` | Hover and active surfaces |
| `--fg` | `#E8E6E1` | Primary text |
| `--muted` | `#A6A9B0` | Secondary text, labels |
| `--faint` | `#7C8089` | Non-essential meta only, never body copy |
| `--line` | `rgba(232, 230, 225, 0.12)` | Hairline rules and borders |
| `--line-strong` | `rgba(232, 230, 225, 0.22)` | Focused or hovered borders |
| `--accent` | `#7B93FF` | Links, focus, active state |
| `--accent-hover` | `#9AACFF` | Hover |
| `--on-accent` | `#0B0C0F` | Text on accent fills |
| `--success` | `#7BD88F` | Availability, success message |
| `--danger` | `#FF9B9B` | Form errors |
| `--selection-bg` | `#7B93FF` | Text selection |
| `--selection-fg` | `#0B0C0F` | Text selection |

Rules:

- Flat backgrounds only. No gradients, glows, noise textures, or glass panels.
- No pure white text. `#E8E6E1` reduces glare on a dark field.
- Accent is a signal, not decoration. Use it for links, focus rings, the
  availability dot, and the primary button. Do not fill large areas with it.
- Images and PDF thumbnails get a 1px `--line` border so white screenshots do
  not float unanchored on a dark page.

### 6.2 Typography

Family: Geist Sans variable, self-hosted WOFF2, SIL OFL 1.1 (license verified
before bundling). Fallback stack: `ui-sans-serif, system-ui, -apple-system,
"Segoe UI", sans-serif`. One family, no decorative second face.

| Role | Size | Line height | Tracking | Weight |
|---|---|---|---|---|
| Display / hero name | `clamp(3.25rem, 11vw, 9.5rem)` | 0.95 | -0.04em | 500 |
| Page title | `clamp(2.5rem, 6vw, 5rem)` | 1.0 | -0.03em | 500 |
| Section heading | `clamp(1.75rem, 3vw, 2.5rem)` | 1.1 | -0.02em | 500 |
| Subheading | `clamp(1.25rem, 2vw, 1.5rem)` | 1.25 | -0.01em | 500 |
| Body | `1.0625rem` (17px) | 1.7 | 0 | 400 |
| Small | `0.875rem` (14px) | 1.6 | 0 | 400 |
| Micro label | `0.6875rem` (11px) | 1.2 | 0.14em | 500, uppercase |
| Index number | `0.8125rem` | 1 | 0.06em | 500, tabular |

Rules:

- Prose max width 68ch. Do not stretch paragraphs across the full container.
- Headings are sentence case, not title case, except proper nouns.
- Micro labels are labels, not decoration. Keep them factual: `Selected work`,
  `Issued`, `Target role`, `Stack`.
- Numbers use `font-variant-numeric: tabular-nums` where aligned.

### 6.3 Spacing and layout

- Base unit: 4px. Steps: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Container: max 1200px. Padding 24px mobile, 40px tablet, 64px desktop.
- Section spacing: `clamp(4.5rem, 9vw, 8rem)` block padding.
- Grid: 12 columns on desktop, 24px gap; prose spans 8 columns.
- Breakpoints: 640, 768, 1024, 1280 (Tailwind defaults).
- Hero uses `min-height: 88svh`, not `100vh`, to survive mobile browser chrome.
- Sticky header is 64px mobile / 72px desktop. Solid `--bg` plus a bottom
  hairline after 8px of scroll. No backdrop blur.

### 6.4 Components

- **Header**: wordmark left, five text links right, CV as an outlined button.
  Mobile: menu button opens a full-screen ink panel with large links. Escape
  closes, focus is trapped, clicking a link closes it, and focus returns to the
  trigger.
- **Hero**: name on two lines, role line, two-sentence intro, availability
  badge, three actions, social links. A "Currently" column shows education and
  focus areas on desktop; stacks below on mobile.
- **Availability badge**: static dot plus text. Optional 2s opacity pulse,
  disabled under `prefers-reduced-motion`. Real status from the Profile model.
- **Section heading**: micro label, heading, optional right-aligned action,
  hairline below.
- **Project index row**: columns `index | title | category | year | arrow`.
  Entire row is one link. Hover shifts the title 4px and raises the surface.
  No hidden hover-only content.
- **Project card**: 4:3 cover, title, tagline, stack as comma-separated text,
  category and year. Border only, no shadow.
- **Project detail**: title block, meta row, cover, action links, then
  Overview, Problem, Contribution, Features, Architecture, Gallery. Previous
  and next project at the end.
- **Certification card**: issuer, title, dates, view and verify actions. Layout
  is a row on desktop and a stack on mobile, not a badge grid.
- **Dialog**: native `<dialog>` for certificates and CV preview. Ink surface,
  1px line, max 960px, close button, Escape, focus return. PDF rendered with
  `<object>` plus a visible download fallback.
- **CV card**: target role, title, description, version, updated date, preview
  and download. Four cards on desktop, one column on mobile.
- **Timeline**: year column and content column, hairline separators. Education
  and experience share the pattern. No icons.
- **Contact form**: visible labels, underline fields, inline errors, disabled
  submit while pending, success panel, explicit throttling message. Honeypot
  field hidden from users and assistive technology.
- **Footer**: large "Let's build something." line, email link, social links,
  education line, copyright. No fake version number or uptime widget.
- **States**: skeleton loaders that become static under reduced motion, an error
  panel with a retry button, and empty states that explain what is missing.

### 6.5 Page composition

- `/` Home: hero, selected work index, about teaser with skill summary, contact
  footer. Deliberately short.
- `/projects` Work index: category filters, project cards, pagination.
- `/projects/:slug` Project detail.
- `/about` About: bio, philosophy, current focus, career interests, skills,
  education, experience, training and activities.
- `/certifications` Certifications.
- `/cv` CV center: master plus role-specific versions.
- `/contact` Contact form and direct details.
- `*` Custom 404.

Navigation: Work, About, Certifications, CV, Contact. The wordmark returns home.

### 6.6 Motion

- CSS transitions only, 240-320ms, `ease-out`.
- Content reveal: 8px translate and opacity, triggered once by
  `IntersectionObserver`. No stagger beyond 40ms per item.
- Respect `prefers-reduced-motion`: no transforms, no pulse, no smooth scroll.
- No animation library. No layout-shifting entrance animations.

### 6.7 Accessibility

- Target WCAG 2.2 AA. Body and muted text tested against `--bg`.
- Skip link to `#main`. One `<main>` per page. Semantic landmarks.
- Visible focus: 2px accent outline with 2px offset, never removed.
- Minimum 44x44px interactive targets.
- Icons always paired with text or an accessible name.
- Decorative images use empty `alt`; content images require admin-entered alt text.
- Dialogs use native `<dialog>` semantics and return focus.
- Form errors tied with `aria-describedby` and `aria-invalid`.
- Route changes move focus to the page heading and announce the new page.

### 6.8 SEO

- Static base metadata in `index.html`: title, description, canonical, OG tags.
- `useSeo` hook sets per-route title, description, canonical, and OG tags.
- A Django sitemap endpoint was part of the original backend design; it is not
  part of the selected static deployment.
- Route-specific canonical and Open Graph URLs use the apex domain. No
  `/api/` sitemap endpoint is required for the static portfolio.
- Known limitation: crawlers that do not execute JavaScript will not see
  per-project metadata. Google does execute it. Prerendering is deferred unless
  search visibility proves insufficient.

## 7. Architecture

### 7.1 Original backend topology (not deployed)

```
Internet
  |
Cloudflare (DNS, TLS at edge, WAF)
  |
VPS
  |-- Caddy (HTTPS origin, compression, security headers)
  |     |-- /            -> React build (dist)
  |     |-- /api/*       -> Gunicorn -> Django + DRF
  |     |-- /admin/*     -> Gunicorn -> Django Admin
  |     |-- /static/*    -> collectstatic volume
  |     `-- /media/*     -> uploads volume
  `-- PostgreSQL 17 (private Docker network)
```

One origin. No cross-origin requests in production. The Vite dev server proxies
`/api`, `/media`, and `/admin` to Django, so the browser still sees one origin in
development. This removes the need for `django-cors-headers` entirely.

This topology is retained to explain the backend source only. The deployed
topology is Render's static CDN serving the React build; there is no Django
origin or database in the request path.

### 7.2 Original backend decisions (reference only)

| Decision | Reason | Consequence |
|---|---|---|
| Django 5.2 LTS + DRF | Stable, supported, matches required stack. | Pin versions in requirements. |
| React 19 + TypeScript + Vite | Required frontend; Vite is the build tool, not a second framework. | `tsc --noEmit` in CI. |
| React Router 7 in library mode | Required router; no framework-mode server. | SPA fallback in Caddy. |
| Tailwind 4 with tokens in CSS | Utility CSS without a component library. | Design tokens live in `src/styles/tokens.css`. |
| Read-only public API | Content is edited in Django Admin. | No JWT, no login UI, no write endpoints. |
| Django Admin as CMS | Required; avoids a second admin app. | Admin is the only write surface. |
| Two apps: `core`, `portfolio` | Clear ownership without app sprawl. | Cross-app imports avoided. |
| `fetch` wrapper, no Axios | One dependency less; small API surface. | Typed `request<T>` helper and `ApiError`. |
| No state library | Pages own their data; no shared client cache. | `useApi` hook with abort support. |
| No Redis, Celery, S3, CDN | Single owner, low traffic, media fits on a volume. | Backups are mandatory; document upgrade path. |
| No django-filter | Two query parameters only. | Filter in `get_queryset`. |
| No drf-spectacular | API is small and documented manually. | `docs/api.md` is the contract. |
| No icon package | Six icons are needed. | Local SVG components. |
| Caddy instead of Nginx | Automatic TLS, 30-line config, built-in compression. | One edge process instead of Nginx + Certbot. |
| Single VPS | Required all-in-one hosting. | Single point of failure; backups and a restore drill required. |

### 7.3 Backend source authentication design (not deployed)

There is exactly one editor. Building JWT auth, token refresh, and a second admin
UI would duplicate Django Admin and add attack surface. Public endpoints are
`GET`/`HEAD`/`OPTIONS` only; unsafe methods return `405`. Admin uses Django's
session auth, CSRF protection, and staff permissions.

The contact endpoint is the only public `POST`. It is protected by a honeypot,
strict validation, and a 5-per-hour per-IP throttle.

### 7.4 Backend source media design (not deployed)

- Uploads go to `MEDIA_ROOT`, mounted as a Docker volume.
- Caddy serves `/media/*` directly with long cache headers for immutable files.
- Files are validated at the model layer: extension, content type, size, and
  image integrity. PDFs are checked for the `%PDF-` header.
- Filenames are never trusted; Django generates stored names.
- Backup covers PostgreSQL and the media volume together.

### 7.5 Backend source contact design (not deployed)

Messages are written to PostgreSQL first. Email notification is optional and
configured through environment variables. A mail failure must never lose a
submission. No Celery: SMTP send happens synchronously with a short timeout, or
is disabled in favour of the admin inbox. This is documented in settings.

### 7.6 Original VPS deployment and cutover (superseded; do not follow)

The originally proposed VPS/Caddy/Gunicorn/PostgreSQL deployment and its origin
certificate, A-record, and admin-protection steps are superseded. Do not
provision a VPS or change DNS based on these old steps. Use
[`render-static-deployment.md`](render-static-deployment.md), and preserve the
legacy Pages deployment until the owner confirms the Render custom domain,
managed TLS, `www` redirect, and direct-route smoke checks.

## 8. Original backend testing strategy (reference)

Backend:

- Django `TestCase`, no pytest dependency.
- Model tests: singleton profile, slug generation, ordering, date constraints,
  file validators, cascade and protect behaviour.
- API tests: anonymous access, pagination, filtering, 404 JSON, 405 on writes,
  contact validation, honeypot, throttling.
- Query-count checks for project list and detail to catch N+1.

Frontend:

- `tsc --noEmit`, ESLint, production build.
- Vitest + React Testing Library for static content, routes, and SEO metadata.
- Manual keyboard and screen-reader pass per page.
- Lighthouse on Home, Projects, Project detail, CV, Contact.

Deployment:

- Render Static Site build with `npm ci && npm run build`, publishing `dist`.
- SPA rewrite serves `index.html` for client-side routes, including refreshes.
- Owner verifies the Render URL, apex domain, `www` redirect, TLS, and assets.
- No backend database, uploaded media volume, or backend service is deployed.

## 9. Original project phases (historical, not the current deployment plan)

| Phase | Scope | Stop condition |
|---|---|---|
| 0 | This document, ERD, API contract, DEVELOPMENT.md | Documents approved |
| 1 | Django skeleton, env, Postgres, health, CI | `/api/health/` returns 200; checks pass |
| 2 | Models, admin, migrations, validators | Model and admin tests pass |
| 3 | Read-only API | Endpoint tests pass |
| 4 | Contact API | Validation, honeypot, throttle tests pass |
| 5 | Frontend foundation and design system | Build, lint, unit tests, keyboard pass |
| 6 | Pages, implemented in sub-steps | Page tests and responsive review |
| 7 | Real content and assets | Claim-by-claim source review |
| 8 | Production deploy | Clean-VM deploy and restore drill |
| 9 | QA and hardening | Lighthouse and security checklist |

## 10. Open dependencies

Content:

- These items block publication of the corresponding content only. Empty
  states are intentional and do not block the static deployment.
- Confirm project-to-repository mapping. Book API repository was not found.
  Legal Document RAG repository is ambiguous. KAVACH naming is ambiguous.
- Four real CV PDFs with versions and target roles.
- Nine certificate files, issue dates, expiry dates, and any verification URLs
  Star actually holds.
- Education dates, email address, LinkedIn URL, location, availability wording.
- Screenshots for each project.
- Optional portrait, only if a real professional photo exists.

Environment:
- Docker Engine and Compose are not installed on the development machine.
  PostgreSQL is not installed either. These are backend-source development
  dependencies only; they are not required to build or deploy the static site.
- The reference images remain unreadable. The live URL is the source of truth
  unless Star describes a material difference.

## 11. Known limitations

- SPA metadata is not visible to crawlers that do not execute JavaScript.
- PDF preview is unreliable on iOS Safari; download is always offered.
- The original single-VPS design has no redundancy; that deployment is
  superseded and is not an active production risk.
- Email notification depends on SMTP; storage-first prevents data loss.
- Django Admin is functional but not a polished editorial experience.
- No site-wide search; seven projects are better served by filters.
- Cloudflare's bot challenge can block command-line checks; verify in a browser.
