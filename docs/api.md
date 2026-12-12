# API Contract

Status: Approved
Base URL: `/api/`
Format: JSON, UTF-8
Authentication: none for public reads; Django Admin session auth for writes

## 1. Conventions

- Endpoints end with a trailing slash. Django's `APPEND_SLASH` is enabled.
- Field names are `snake_case`, matching DRF and PostgreSQL.
- Read endpoints allow `GET`, `HEAD`, and `OPTIONS`. Other methods return `405`.
- Unknown resources return JSON `404` with a `detail` message.
- Validation failures return `400` with field-keyed arrays.
- Absolute file URLs are built from the request, so they work in development and
  production without client-side URL assembly.
- No API version prefix. There is one consumer deployed from the same repository,
  so version negotiation would add complexity without benefit. This is recorded
  as a deliberate decision.

## 2. Endpoints

| Method | Path | Auth | Pagination | Purpose |
|---|---|---|---|---|
| GET | `/api/health/` | Public | No | Liveness and database check |
| GET | `/api/profile/` | Public | No | Singleton profile |
| GET | `/api/social-links/` | Public | No | Active social links |
| GET | `/api/skill-categories/` | Public | No | Categories with nested skills |
| GET | `/api/project-categories/` | Public | No | Project categories |
| GET | `/api/projects/` | Public | Yes | Project summaries |
| GET | `/api/projects/{slug}/` | Public | No | Project detail |
| GET | `/api/certifications/` | Public | No | Certifications |
| GET | `/api/cvs/` | Public | No | Active CV documents |
| GET | `/api/cvs/{slug}/download/` | Public | No | PDF download with attachment header |
| GET | `/api/education/` | Public | No | Education entries |
| GET | `/api/experience/` | Public | No | Experience entries |
| POST | `/api/contact/` | Public | No | Contact form submission |
| GET | `/admin/` | Staff session | No | Django Admin (HTML) |

No public write endpoints exist for profile, projects, skills, certifications,
education, experience, CVs, or social links. Editing happens in Django Admin.

## 3. Health

### `GET /api/health/`

Runs `SELECT 1` against PostgreSQL.

`200 OK`

```json
{ "status": "ok" }
```

`503 Service Unavailable`

```json
{ "status": "unavailable" }
```

No version numbers, environment names, or exception details are exposed.

## 4. Profile

### `GET /api/profile/`

`200 OK`

```json
{
  "full_name": "Star Hang Songmi Limbu",
  "display_name": "Star Hang",
  "headline": "Backend & Full-Stack Engineer",
  "hero_intro": "I build backend systems and full-stack applications, with a focus on AI-integrated software.",
  "about": "Final-year Computer Engineering student...",
  "philosophy": "...",
  "current_focus": "...",
  "career_interests": "...",
  "location": "Nepal",
  "email": "hello@example.com",
  "availability": {
    "status": "open",
    "note": "Open to backend and full-stack roles"
  },
  "portrait": null,
  "updated_at": "2026-12-11T10:00:00+05:45"
}
```

Rules:

- If no profile row exists, return `404` with
  `{"detail": "Profile is not configured."}`. The frontend shows an empty state
  rather than inventing content.
- `portrait` is `null` or an absolute URL.
- `email` is a public contact address, not a credential.

## 5. Social links

### `GET /api/social-links/`

`200 OK`

```json
[
  {
    "platform": "github",
    "label": "GitHub",
    "url": "https://github.com/starhanglimbu62",
    "icon_key": "github"
  },
  {
    "platform": "linkedin",
    "label": "LinkedIn",
    "url": "https://www.linkedin.com/in/...",
    "icon_key": "linkedin"
  }
]
```

Only `is_active=true` rows are returned, ordered by `order`.

## 6. Skills

### `GET /api/skill-categories/`

Grouped to avoid one request per category.

`200 OK`

```json
[
  {
    "name": "Programming Languages",
    "slug": "programming-languages",
    "skills": [
      { "name": "Python" },
      { "name": "JavaScript" }
    ]
  },
  {
    "name": "Backend Development",
    "slug": "backend-development",
    "skills": [
      { "name": "Django" },
      { "name": "Django REST Framework" }
    ]
  }
]
```

Ordered by category `order`, then skill `order`. No proficiency values exist in
the schema or the response.

## 7. Projects

### `GET /api/projects/`

Query parameters:

| Parameter | Values | Behaviour |
|---|---|---|
| `category` | category slug | Exact filter; unknown slug returns an empty page |
| `featured` | `true` / `false` | Boolean filter |
| `page` | integer | Page number, default 1 |
| `page_size` | integer 1-24 | Optional; server caps at 24 |

Page size is 9. Ordering is `order`, then `-year`, then `title`.

`200 OK`

```json
{
  "count": 7,
  "next": "https://starhanglimbu.com.np/api/projects/?page=2",
  "previous": null,
  "results": [
    {
      "slug": "identityai",
      "title": "IdentityAI",
      "tagline": "Privacy-preserving identity and age verification",
      "category": { "name": "AI / Security", "slug": "ai-security" },
      "tech_stack": ["Django", "Next.js", "Circom"],
      "year": 2025,
      "cover_image": "https://starhanglimbu.com.np/media/projects/covers/identityai.webp",
      "is_featured": true
    }
  ]
}
```

The list response intentionally omits long text and gallery images.

### `GET /api/projects/{slug}/`

`200 OK`

```json
{
  "slug": "identityai",
  "title": "IdentityAI",
  "tagline": "Privacy-preserving identity and age verification",
  "summary": "A verification flow that proves an age boundary without revealing the underlying date of birth.",
  "problem": "...",
  "contribution": "...",
  "features": [
    "Zero-knowledge proof concept for an AGE_OVER_18 boundary",
    "Django backend with a REST API"
  ],
  "architecture": "...",
  "tech_stack": ["Django", "Next.js", "Circom"],
  "repo_url": "https://github.com/starhanglimbu62/indentity_ai",
  "live_url": null,
  "year": 2025,
  "cover_image": "https://starhanglimbu.com.np/media/projects/covers/identityai.webp",
  "images": [
    {
      "image": "https://starhanglimbu.com.np/media/projects/gallery/identityai-1.webp",
      "alt_text": "Verification form with an age proof request",
      "caption": "Proof request flow"
    }
  ],
  "category": { "name": "AI / Security", "slug": "ai-security" },
  "updated_at": "2026-12-11T10:00:00+05:45"
}
```

`404 Not Found`

```json
{ "detail": "No Project matches the given query." }
```

`live_url` is `null` when no deployment exists. The frontend must not render a
disabled "Live demo" button or imply deployment.

## 8. Project categories

### `GET /api/project-categories/`

`200 OK`

```json
[
  { "name": "Backend", "slug": "backend" },
  { "name": "AI / ML", "slug": "ai-ml" },
  { "name": "Full-Stack", "slug": "full-stack" },
  { "name": "Security", "slug": "security" }
]
```

## 9. Certifications

### `GET /api/certifications/`

`200 OK`

```json
[
  {
    "title": "Software Engineer",
    "issuer": "HackerRank",
    "issue_date": "2026-02-14",
    "expiry_date": null,
    "credential_url": null,
    "file": "https://starhanglimbu.com.np/media/certifications/hackerrank-software-engineer.pdf",
    "file_type": "pdf",
    "is_featured": true
  }
]
```

Rules:

- `file` is `null` when no certificate file was uploaded.
- `file_type` is `"image"`, `"pdf"`, or `null`.
- `credential_url` is `null` unless Star supplied a real verification URL.
- Expiry is not computed server-side; the frontend compares `expiry_date` to the
  current date for display only.
- The public response never invents issuer names, dates, or URLs.

## 10. CV documents

### `GET /api/cvs/`

`200 OK`

```json
[
  {
    "slug": "master",
    "title": "Master CV",
    "description": "Complete professional profile, projects, skills, and education.",
    "target_role": "All roles",
    "file": "https://starhanglimbu.com.np/media/cvs/star-hang-master-v1.2.pdf",
    "download_url": "https://starhanglimbu.com.np/api/cvs/master/download/",
    "version": "1.2",
    "updated_at": "2026-12-01T09:30:00+05:45"
  }
]
```

Only `is_active=true` rows are returned, ordered by `order`.

### `GET /api/cvs/{slug}/download/`

- Streams the PDF with `Content-Disposition: attachment`.
- `404` if the slug is unknown or the document is inactive.
- No authentication. These are public documents.
- The filename is derived from the title and version, not from the uploaded
  file's original name.

## 11. Education

### `GET /api/education/`

`200 OK`

```json
[
  {
    "institution": "Kantipur City College",
    "degree": "Bachelor of Engineering",
    "field_of_study": "Computer Engineering",
    "location": "Kathmandu, Nepal",
    "start_date": "2022-09-01",
    "end_date": null,
    "is_current": true,
    "description": "..."
  }
]
```

Ordered by `order`, then newest start date. Education dates must come from Star.

## 12. Experience

### `GET /api/experience/`

`200 OK`

```json
[
  {
    "kind": "internship",
    "role": "Backend Developer Intern",
    "organization": "Example",
    "location": "Remote",
    "start_date": "2025-06-01",
    "end_date": "2025-09-30",
    "is_current": false,
    "description": "...",
    "highlights": ["..."]
  }
]
```

`kind` is one of `work`, `internship`, `training`, `activity`. If the list is
empty, the frontend hides the section. No employment history is generated.

## 13. Contact

### `POST /api/contact/`

Request:

```json
{
  "name": "Recruiter Name",
  "email": "recruiter@example.com",
  "subject": "Backend role",
  "message": "We are hiring a backend engineer...",
  "website": ""
}
```

`website` is the honeypot. It is hidden from users and assistive technology. It
must be present and empty.

Validation:

| Field | Rule |
|---|---|
| `name` | 2-120 chars, trimmed |
| `email` | Valid email, max 254 chars |
| `subject` | 3-160 chars, trimmed |
| `message` | 20-4000 chars, trimmed |
| `website` | Must be empty |

`201 Created`

```json
{ "detail": "Message received." }
```

`400 Bad Request`

```json
{
  "email": ["Enter a valid email address."],
  "message": ["Ensure this field has at least 20 characters."]
}
```

Honeypot behaviour: if `website` is non-empty, return `400` with a generic
`{"detail": "Unable to submit this form."}` and do not persist anything.

`429 Too Many Requests`

```json
{ "detail": "Request was throttled. Expected available in 3400 seconds." }
```

Throttle: 5 submissions per hour per IP for anonymous users. No CAPTCHA
dependency in v1. If abuse appears, add Cloudflare Turnstile at the edge.

Storage:

- Every accepted message is written to PostgreSQL before any optional email
  notification.
- Messages are reviewed in Django Admin. `is_read` supports triage.
- No IP address is stored.

## 14. Errors

| Status | Shape | When |
|---|---|---|
| 400 | `{field: [messages]}` | Validation failure |
| 401 | `{ "detail": "..." }` | Admin session required (HTML pages) |
| 403 | `{ "detail": "..." }` | Permission denied |
| 404 | `{ "detail": "..." }` | Unknown slug or missing singleton |
| 405 | `{ "detail": "Method \"POST\" not allowed." }` | Write attempt on read-only endpoint |
| 429 | `{ "detail": "...throttled..." }` | Contact rate limit |
| 500 | `{ "detail": "A server error occurred." }` | Unhandled error; details logged only |

Production never returns a traceback in a JSON response. `DEBUG` is false.

## 15. Caching

- API responses: `Cache-Control: no-cache` so admin edits appear on refresh.
  No Redis and no server-side page cache.
- Contact rate-limit state uses a shared file-based cache so Gunicorn workers on
  the single VPS enforce the same per-IP limit.
- `/media/*`: immutable, one-year cache. Uploaded filenames include a random
  suffix from Django.
- `/static/*`: immutable, one-year cache. Filenames are content-hashed by Vite
  for the frontend and by `collectstatic` for Django Admin.
- `/`: no-cache HTML shell; the SPA fetches fresh API data.

## 16. Non-API routes

| Path | Purpose |
|---|---|
| `/sitemap.xml` | Django sitemaps: static routes plus project detail URLs |
| `/robots.txt` | Static file pointing to the sitemap |
| `/admin/` | Django Admin, staff-only |
| `/*` | SPA fallback to `index.html` |

## 17. TypeScript types

A single `src/types/api.ts` mirrors these responses. The types are hand-written;
no code generator is added. When a serializer changes, the type and the test
fixture change in the same commit.

Example:

```ts
export interface ProjectSummary {
  slug: string;
  title: string;
  tagline: string;
  category: { name: string; slug: string };
  tech_stack: string[];
  year: number;
  cover_image: string | null;
  is_featured: boolean;
}
```

## 18. API testing checklist

- Anonymous `GET` succeeds on every public endpoint.
- `POST`, `PUT`, `PATCH`, `DELETE` return `405` on read-only endpoints.
- Unknown project slug returns JSON `404`.
- Project pagination returns 9 items and a valid `next` link.
- Category filter returns only matching projects.
- `page_size=999` is capped at 24.
- Contact validation rejects short messages and invalid email.
- Honeypot submissions are not stored.
- The sixth contact submission within an hour returns `429`.
- Inactive CVs are absent from the list and return `404` on download.
- Inactive social links are absent.
- Media URLs are absolute and point at the request host.
- No response contains a stack trace, secret, or internal path.
