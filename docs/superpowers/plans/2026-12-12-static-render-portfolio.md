# Free Static Render Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the current API-driven React portfolio into a self-contained static site that can be hosted on Render's free Static Site plan.

**Architecture:** Store typed portfolio data in the frontend source tree and have every page render synchronously from that data. Publish `frontend/dist` as a Render Static Site with SPA fallback; do not deploy Django, PostgreSQL, or a runtime contact endpoint.

**Tech Stack:** React 19, TypeScript, Vite 8, React Router 7, Tailwind CSS 4, Render Static Sites.

**Spec:** `docs/superpowers/specs/2026-12-12-free-static-render-design.md`

## Global Constraints

- Render service type: Static Site, with repository root `frontend/`, build command `npm ci && npm run build`, and publish directory `dist/`.
- The React app must load content from typed, version-controlled local data rather than `fetch` calls to `/api/`.
- Project, certification, education, experience, skills, profile, and social content remain empty when no verified source is available; pages show deliberate empty states rather than fabricated examples.
- Static public assets live in the frontend public assets directory. Real CVs, certificates, portrait, and screenshots are added only when provided and verified by the owner.
- React Router routes use a Render static-site rewrite to `index.html`.
- Per-route SEO metadata is set client-side. Static metadata remains in the base HTML.
- `starhanglimbu.com.np` is canonical and `www.starhanglimbu.com.np` redirects to it.
- Existing Django/backend source is retained but is not part of the static build or Render deployment.
- Do not remove legacy `index.html` or `CNAME`, or change Cloudflare DNS, before the Render deployment and custom domain are verified.

## Review Focus

- Missing profile/email: show useful empty states and never create a placeholder `mailto:` action. Covered by Tasks 1 and 2.
- Unknown category, invalid page, or empty project list: render a valid empty result and stable pagination rather than an error or broken URL. Covered by Task 2.
- Unknown project slug on direct navigation/refresh: Render must serve the SPA shell and React must show its 404 page. Covered by Tasks 3 and 4.
- Missing CV/certificate asset: hide preview/download actions or show a deliberate unavailable state; never link back to `/api/`. Covered by Task 2.
- Root and `www` domain routing/TLS: apex loads the site and `www` redirects only after DNS and managed TLS are validated. Covered by Task 4's deployment smoke checklist.

---

### Task 1: Define typed local portfolio content

**Files:**
- Create: `frontend/src/types/content.ts`
- Create: `frontend/src/data/portfolio.ts`
- Create: `frontend/src/data/portfolio.test.ts`

**Interfaces:**
- Produces `PortfolioContent` with `profile: Profile | null`, and arrays for `socialLinks`, `skillCategories`, `projectCategories`, `projects`, `certifications`, `cvs`, `education`, and `experience`.
- Produces `portfolio: PortfolioContent`, initially using `null` profile and empty arrays until verified content is supplied.
- `CVDocument.file` is a same-site public path or `null`; there is no API `download_url`. Keep `types/api.ts` until Task 2 migrates its imports.

- [ ] **Step 1: Write failing tests for the local data contract**

Assert every collection exists, profile is nullable, empty content is valid, project slugs are unique, and file paths (when present) begin with `/` and contain no `/api/`.

- [ ] **Step 2: Run `cd frontend && npm test -- --run src/data/portfolio.test.ts` and verify it fails because local data is missing**

- [ ] **Step 3: Define content interfaces and initial empty `portfolio`**

Move API-shaped domain interfaces into `types/content.ts`, remove API-only pagination/contact submission fields, and use static `file` paths for CV documents.

- [ ] **Step 4: Run the data test, typecheck, and lint**

Run: `cd frontend && npm test -- --run src/data/portfolio.test.ts && npm run typecheck && npm run lint`

### Task 2: Convert all pages and shared components to local data

**Files:**
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/pages/HomePage.tsx`
- Modify: `frontend/src/pages/AboutPage.tsx`
- Modify: `frontend/src/pages/ProjectsPage.tsx`
- Modify: `frontend/src/pages/ProjectDetailPage.tsx`
- Modify: `frontend/src/pages/CertificationsPage.tsx`
- Modify: `frontend/src/pages/CvPage.tsx`
- Modify: `frontend/src/pages/ContactPage.tsx`
- Modify: `frontend/src/components/Header.tsx`
- Modify: `frontend/src/components/Footer.tsx`
- Modify: `frontend/src/components/CvCard.tsx`
- Modify: `frontend/src/components/ProjectIndex.tsx`
- Modify: `frontend/src/components/ProjectCard.tsx`
- Modify: `frontend/src/components/CertificateCard.tsx`
- Modify: `frontend/src/components/CategoryFilter.tsx`
- Modify: `frontend/src/hooks/useSeo.ts`
- Create: `frontend/src/lib/projects.ts`
- Create: `frontend/src/lib/projects.test.ts`
- Delete: `frontend/src/components/ContactForm.tsx`
- Delete: `frontend/src/hooks/useApi.ts`
- Delete: `frontend/src/hooks/useApi.test.tsx`
- Delete: `frontend/src/lib/api.ts`
- Delete: `frontend/src/lib/api.test.ts`
- Delete: `frontend/src/components/LoadingState.tsx`
- Delete: `frontend/src/components/ErrorState.tsx`
- Modify/delete: frontend page tests that currently mock `/api/*`
- Modify: `frontend/src/styles/global.css`

**Interfaces:**
- Consumes: `portfolio` and the exported content types from Task 1.
- Produces: `filterProjects(projects: ProjectDetail[], category: string | null): ProjectDetail[]`, `getProjectPage(projects: ProjectDetail[], category: string | null, requestedPage: number, pageSize?: number): ProjectPage`, and `findProject(projects: ProjectDetail[], slug: string): ProjectDetail | undefined`.
- `ProjectPage` contains `items`, normalized `page`, `pageCount`, `hasPrevious`, and `hasNext`; default `pageSize` is 9. Empty results use `page: 1`, `pageCount: 0`, and both navigation flags false.

- [ ] **Step 1: Write failing tests for local filtering, pagination, project lookup, missing files, and mailto behavior**

Assert unknown categories and empty collections return zero items, invalid/non-positive page values normalize to page 1, out-of-range pages clamp to the final page, previous/next flags match the result, unknown slugs return `undefined`, no email means no `mailto:` anchor, and a CV with `file: null` renders no preview/download action.

- [ ] **Step 2: Run the new focused tests and verify they fail**

Run: `cd frontend && npm test -- --run src/lib/projects.test.ts`

- [ ] **Step 3: Implement static local project helpers**

Keep category/page state in the existing query parameters. Filter and paginate the local project array without network calls; use the full ordered local array for adjacent project navigation.

- [ ] **Step 4: Replace `useApi` usage with `portfolio` reads**

Update all seven routes plus Header/Footer. Keep empty states. Contact displays the verified email as a `mailto:` action; it has no form. CV preview/download use the same local `cv.file` path. Certificate actions are omitted when values are absent.

- [ ] **Step 5: Remove runtime API/proxy dependencies**

Delete the obsolete API client, API hook, contact form, API-only types, and loading/error states/tests. Remove Vite `/api`, `/media`, and `/admin` proxies. Confirm `rg '/api/|useApi|request\\(' frontend/src` finds no runtime calls.

- [ ] **Step 6: Run focused and complete frontend verification**

Run: `cd frontend && npm test -- --run && npm run lint && npm run typecheck && npm run build`

### Task 3: Configure Render Static Site and SPA routing

**Files:**
- Create: `render.yaml`
- Modify: `frontend/vite.config.ts`
- Create: `frontend/src/tests/static-site.test.tsx`

**Interfaces:**
- Render Blueprint declares a `static` service with `rootDir: frontend`, `buildCommand: npm ci && npm run build`, `staticPublishPath: dist`, and a rewrite from `/*` to `/index.html`.
- Render service does not declare a backend, database, disk, secret environment variable, or custom domain that requires an owner account action.

- [ ] **Step 1: Write failing tests for SPA route fallback expectations and built asset paths**

Test route rendering from a direct `/projects/:slug` URL through the React Router test harness and assert generated links/assets are root-relative, not `/api/` paths.

- [ ] **Step 2: Run the focused test and verify it fails before static hosting configuration**

- [ ] **Step 3: Add Render static service configuration**

Use the approved root/build/publish values and the SPA rewrite route. Keep custom-domain verification out of the Blueprint because Render account/domain authorization is owner-managed.

- [ ] **Step 4: Build and inspect output**

Run: `cd frontend && npm ci && npm run build`; verify `frontend/dist/index.html`, bundled font assets, and `frontend/dist` public assets exist.

### Task 4: Update SEO, project documentation, and cutover checklist

**Files:**
- Modify: `frontend/index.html`
- Modify: `frontend/src/hooks/useSeo.ts`
- Modify: `README.md`
- Modify: `DEVELOPMENT.md`
- Modify: `docs/design.md`
- Create: `docs/render-static-deployment.md`

**Interfaces:**
- Base canonical and OG URL use `https://starhanglimbu.com.np/`.
- Route metadata remains set by `useSeo`; no API sitemap endpoint is required for the static portfolio.
- Deployment checklist identifies exact manual Render and Cloudflare dashboard steps and never requests credentials in chat.

- [ ] **Step 1: Add failing SEO tests for the root and a nested route**

Assert title, description, canonical, and OG metadata use the apex domain and route path; ensure URLs are absolute and never contain `/api/`.

- [ ] **Step 2: Run the SEO tests and verify the missing/incorrect metadata behavior**

- [ ] **Step 3: Update metadata and deployment docs**

Document Render static service creation, build/publish settings, route fallback, custom domain addition, Render-provided DNS records, managed TLS verification, and `www` to apex redirect. Mark the earlier VPS/Django deployment design as superseded for the selected free deployment, while retaining the backend source and its docs as non-deployed reference.

- [ ] **Step 4: Add an owner-run cutover checklist**

The checklist must require testing the Render URL first, applying only Render-issued DNS records in Cloudflare, validating apex and `www` HTTPS/routing/assets, and preserving the old Pages site until success. No DNS changes are performed by code or scripts.

- [ ] **Step 5: Run all frontend tests and documentation checks**

Run: `cd frontend && npm test -- --run && npm run lint && npm run typecheck && npm run build`

### Task 5: Verify the deployed static site and custom-domain readiness

**Files:**
- Modify: `DEVELOPMENT.md`
- Modify: `docs/render-static-deployment.md`

**Interfaces:**
- Requires owner authorization to connect the GitHub repository to Render and owner-applied DNS changes.
- Produces verified checks for Render deploy URL, direct-route refresh, canonical domain, `www` redirect, TLS, and all static assets.

- [ ] **Step 1: Deploy from the owner-authorized Render dashboard**

Create the Static Site from `render.yaml`; do not ask for or store account credentials in chat.

- [ ] **Step 2: Test the `onrender.com` URL before adding the custom domain**

Check `/`, `/about`, `/projects`, `/projects/<known-slug>`, `/cv`, `/contact`, unknown route, browser refresh, mobile navigation, missing-content states, and available static file downloads.

- [ ] **Step 3: Add apex and `www` domains in Render and apply the exact DNS records in Cloudflare**

Use only the DNS records Render displays for this service. Do not copy generic addresses from documentation or remove existing Pages DNS until the new origin verifies.

- [ ] **Step 4: Verify TLS and canonical redirect**

Confirm `https://starhanglimbu.com.np` serves the static portfolio, `https://www.starhanglimbu.com.np` redirects to apex, and deep links/assets work after refresh.

- [ ] **Step 5: Record deployment status and remaining content blockers**

Mark hosting complete only after owner-confirmed DNS/TLS checks. Keep CVs, certificate details, project mappings, email, social URLs, and other missing source content listed as blocked until supplied and reviewed.
