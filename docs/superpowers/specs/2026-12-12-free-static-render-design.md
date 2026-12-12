# Free Static Render Portfolio Design

Status: Approved
Owner: Star Hang Songmi Limbu
Repository: `starhanglimbu62/portfolio`
Canonical domain: `starhanglimbu.com.np`
Date: 2026-12-12

## Intent

Deploy the portfolio on Render without monthly service costs. Keep the existing
React visual experience, but make the deployed site entirely static so it does
not depend on a Django web service, database, or persistent upload storage.

## Goals

- Serve the portfolio as a Render Static Site on the free tier.
- Keep the React, TypeScript, Vite, Tailwind, and React Router frontend.
- Keep the current single-origin user experience.
- Use only accurate, owner-provided portfolio claims, files, and links.
- Use a `mailto:` contact action, with no form backend or external form provider.
- Use `starhanglimbu.com.np` as canonical and redirect `www` to the apex domain.
- Preserve keyboard access, responsive layouts, reduced-motion behavior, and
  the approved dark visual system.

## Non-goals and anti-goals

- No deployed Django service, Django Admin, PostgreSQL, contact API, or API
  dependency.
- No dynamic content editing through a CMS; content changes require a source
  edit and redeploy.
- No file uploads at runtime. CVs, certificates, and images are build-time
  public assets only.
- No paid Render services, persistent disks, or paid external storage.
- No invented projects, repositories, credentials, dates, email addresses,
  social profiles, availability, metrics, or deployment claims.
- Do not remove the legacy root `index.html` or `CNAME` until the new static
  site is built, tested, and ready for the DNS cutover.

## Approaches

1. **Paid Render full-stack deployment** — keeps Django Admin, PostgreSQL, and
   persistent uploads. It best preserves the approved original architecture,
   but conflicts with the owner's $0 monthly hosting choice.
2. **Free Render Static Site with local content** — builds the existing React
   frontend into static assets and stores content/assets in the repository.
   This removes runtime editing and backend features but matches the budget.
   **Chosen by the owner.**
3. **Free Render web service and database** — can demonstrate the backend, but
   free services sleep, uploads are ephemeral, and free Postgres expires after
   30 days. It is not suitable for the intended long-lived portfolio.

## Constraints and decisions

- Render service type: Static Site, with repository root `frontend/`, build
  command `npm ci && npm run build`, and publish directory `dist/`.
- The React app must load content from typed, version-controlled local data
  rather than `fetch` calls to `/api/`.
- Project, certification, education, experience, skills, profile, and social
  content remain empty when no verified source is available; pages show
  deliberate empty states rather than fabricated examples.
- Static public assets live in the frontend public assets directory. Real CVs,
  certificates, portrait, and screenshots are added only when provided and
  verified by the owner.
- React Router routes use a Render static-site rewrite to `index.html`.
- Per-route SEO metadata is set client-side. Static metadata remains in the
  base HTML. Search engine metadata that requires JavaScript execution remains
  a known SPA limitation unless prerendering is separately approved.
- Render's free service may sleep or be subject to included usage limits.
  Custom-domain setup and TLS must be verified before changing Cloudflare DNS.
- `www.starhanglimbu.com.np` redirects to `starhanglimbu.com.np`.
- Existing Django/backend source is retained in the repository for now but is
  not part of the static build or Render deployment. Removing that code is
  outside this deployment redesign.

## Contact experience

The Contact route and footer show the verified public email as a `mailto:`
link. They do not show a submission form. If no public email has been supplied,
the site shows an explicit contact-not-configured state.

## Remaining owner-supplied content

The build can proceed with empty states, but a finished recruiter-facing
portfolio still needs verified project/repository mappings, CV PDFs,
certificate files and verification details, education/experience dates,
screenshots, public email, real social URLs, location, and availability wording.
The existing open dependencies in `docs/design.md` remain in force.

## Cutover and safety

- Deploy and test the Render URL before touching the active Cloudflare DNS.
- Add the custom domain in Render, then apply only the exact DNS records Render
  displays.
- Verify TLS, root and `www` behavior, route fallback, assets, and responsive
  page behavior on the custom domain before disabling the existing Pages site.
- Do not request or store Cloudflare or Render passwords/API tokens in chat.
- The owner performs account authorization and DNS changes in their own
  dashboard; configuration values that are secrets are entered directly there.
