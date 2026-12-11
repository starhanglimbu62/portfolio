# Database Design and Entity Relationships

Status: Approved; implemented in Phase 2
Database: PostgreSQL 17
Django: 5.2 LTS

## 1. Conventions

- Primary keys: `BigAutoField`.
- Every content model has `created_at` and `updated_at` (`auto_now_add` and
  `auto_now`). Contact has only `created_at`.
- Ordering is explicit through a positive integer `order` field. Admin uses
  `list_editable`, so no drag-and-drop dependency is needed.
- Slugs are unique, auto-generated from the title on first save, and editable.
  Uniqueness is enforced by `UniqueConstraint` and collisions get a numeric suffix.
- Deletion behaviour is deliberate: categories use `PROTECT` so a category
  cannot silently orphan content; project gallery images use `CASCADE`.
- No `User` foreign keys. This is a single-editor site; Django's auth `User` is
  used only for admin access.
- Uploaded files are validated at the model layer, not only in the form.

## 2. Relationship overview

```
core.Profile              singleton (pk = 1)
core.SocialLink           standalone, ordered, activatable
core.ContactSubmission    standalone, created by the public form

portfolio.SkillCategory   1 ───── N  Skill
portfolio.ProjectCategory 1 ───── N  Project 1 ───── N  ProjectImage

portfolio.Certification   standalone
portfolio.Education       standalone
portfolio.Experience      standalone
portfolio.CVDocument      standalone
```

There are no many-to-many tables. Project technology is a validated JSON list,
not a tag join table, because it is display metadata and filtering happens by
category.

## 3. core models

### 3.1 Profile

Singleton. Exactly one row, primary key fixed to `1`.

| Field | Type | Constraints |
|---|---|---|
| `id` | BigAutoField | Primary key; must equal 1 |
| `full_name` | CharField(120) | Required |
| `display_name` | CharField(80) | Required; used in the hero and wordmark |
| `headline` | CharField(160) | Required; e.g. "Backend & Full-Stack Engineer" |
| `hero_intro` | TextField | Required, max 320 chars validated |
| `about` | TextField | Required |
| `philosophy` | TextField | Blank allowed |
| `current_focus` | TextField | Blank allowed |
| `career_interests` | TextField | Blank allowed |
| `location` | CharField(120) | Blank allowed |
| `email` | EmailField | Required |
| `availability_status` | CharField(16) | Choices: `open`, `limited`, `closed` |
| `availability_note` | CharField(160) | Blank allowed |
| `portrait` | ImageField | Blank, `upload_to="profile/"`, image validators |
| `created_at` | DateTimeField | Auto |
| `updated_at` | DateTimeField | Auto |

Constraints:

- `CheckConstraint(check=Q(pk=1), name="profile_singleton")`.
- `save()` forces `pk = 1`.
- Admin disables add when a row exists and disables delete.

Indexes: none beyond the primary key.

### 3.2 SocialLink

| Field | Type | Constraints |
|---|---|---|
| `platform` | CharField(20) | Choices: `github`, `linkedin`, `email`, `x`, `instagram`, `website`, `other` |
| `label` | CharField(60) | Required; visible text |
| `url` | URLField | Required |
| `icon_key` | CharField(40) | Blank; maps to a local SVG component |
| `order` | PositiveSmallIntegerField | Default 0 |
| `is_active` | BooleanField | Default true |
| `created_at`, `updated_at` | DateTimeField | Auto |

Constraints and ordering:

- `Meta.ordering = ["order", "id"]`.
- Index on `(is_active, order)`.
- No invented URLs. Admin must enter real profiles only.

### 3.3 ContactSubmission

| Field | Type | Constraints |
|---|---|---|
| `name` | CharField(120) | Required, 2-120 chars |
| `email` | EmailField | Required |
| `subject` | CharField(160) | Required, 3-160 chars |
| `message` | TextField | Required, 20-4000 chars |
| `is_read` | BooleanField | Default false |
| `created_at` | DateTimeField | Auto |

Constraints and ordering:

- `Meta.ordering = ["-created_at"]`.
- Index on `(is_read, -created_at)`.
- No IP address or user agent is stored. This is a privacy choice.
- The honeypot field exists only on the serializer and is never persisted.

## 4. portfolio models

### 4.1 SkillCategory

| Field | Type | Constraints |
|---|---|---|
| `name` | CharField(80) | Required, unique |
| `slug` | SlugField | Unique |
| `order` | PositiveSmallIntegerField | Default 0 |
| `created_at`, `updated_at` | DateTimeField | Auto |

Ordering: `["order", "name"]`.

Seed categories (content, not schema): Programming Languages, Backend
Development, Frontend Development, Databases, AI and Machine Learning, Security,
Tools and Platforms.

### 4.2 Skill

| Field | Type | Constraints |
|---|---|---|
| `category` | ForeignKey(SkillCategory) | `on_delete=PROTECT`, `related_name="skills"` |
| `name` | CharField(80) | Required |
| `order` | PositiveSmallIntegerField | Default 0 |
| `created_at`, `updated_at` | DateTimeField | Auto |

Constraints:

- `UniqueConstraint(fields=["category", "name"])`.
- No proficiency, percentage, level, or years field. Proficiency claims are not
  supported by the source data.

Ordering: `["order", "name"]`. Index on `(category, order)`.

### 4.3 ProjectCategory

| Field | Type | Constraints |
|---|---|---|
| `name` | CharField(80) | Required, unique |
| `slug` | SlugField | Unique |
| `order` | PositiveSmallIntegerField | Default 0 |
| `created_at`, `updated_at` | DateTimeField | Auto |

Ordering: `["order", "name"]`.

### 4.4 Project

| Field | Type | Constraints |
|---|---|---|
| `category` | ForeignKey(ProjectCategory) | `PROTECT`, `related_name="projects"` |
| `title` | CharField(120) | Required |
| `slug` | SlugField | Unique |
| `tagline` | CharField(160) | Required, one line |
| `summary` | TextField | Required, max 400 chars validated |
| `problem` | TextField | Required |
| `contribution` | TextField | Required |
| `features` | JSONField(default=list) | List of non-empty strings, max 12 items |
| `architecture` | TextField | Required; technical highlights |
| `tech_stack` | JSONField(default=list) | List of non-empty strings, max 20 items |
| `repo_url` | URLField | Blank allowed |
| `live_url` | URLField | Blank allowed; blank means no live deployment |
| `year` | PositiveSmallIntegerField | Required, 2000 to current year + 1 |
| `cover_image` | ImageField | `upload_to="projects/covers/"`, image validators |
| `is_featured` | BooleanField | Default false |
| `order` | PositiveSmallIntegerField | Default 0 |
| `created_at`, `updated_at` | DateTimeField | Auto |

Validation:

- `features` and `tech_stack` are validated as lists of trimmed, non-empty
  strings; duplicates are rejected or de-duplicated in `clean()`.
- `repo_url` and `live_url` are never generated. If Star has no live deployment,
  the field stays blank and the frontend hides the button.
- `year` describes the project year, not a deployment claim.

Ordering: `["order", "-year", "title"]`.

Indexes: `(is_featured, order)`, `(category, order)`, unique `slug`.

### 4.5 ProjectImage

| Field | Type | Constraints |
|---|---|---|
| `project` | ForeignKey(Project) | `CASCADE`, `related_name="images"` |
| `image` | ImageField | `upload_to="projects/gallery/"`, image validators |
| `alt_text` | CharField(160) | Required; accessibility description |
| `caption` | CharField(200) | Blank allowed |
| `order` | PositiveSmallIntegerField | Default 0 |
| `created_at`, `updated_at` | DateTimeField | Auto |

Ordering: `["order", "id"]`. Index on `(project, order)`.

Admin uses a tabular inline with a thumbnail preview.

### 4.6 Certification

| Field | Type | Constraints |
|---|---|---|
| `title` | CharField(160) | Required |
| `issuer` | CharField(120) | Required |
| `issue_date` | DateField | Required |
| `expiry_date` | DateField | Nullable, blank |
| `credential_url` | URLField | Blank; only if Star holds a real verification URL |
| `file` | FileField | Blank; image or PDF, `upload_to="certifications/"` |
| `is_featured` | BooleanField | Default false |
| `order` | PositiveSmallIntegerField | Default 0 |
| `created_at`, `updated_at` | DateTimeField | Auto |

Validation:

- If both dates exist, `expiry_date >= issue_date`.
- File extension must be `jpg`, `jpeg`, `png`, `webp`, or `pdf`.
- Image files run the image validator; PDFs run the PDF validator.
- A missing file is allowed so an incomplete record does not force fake data.
  The frontend shows "No file attached" instead of a broken viewer.

Ordering: `["order", "-issue_date"]`. Index on `(order, -issue_date)`.

### 4.7 Education

| Field | Type | Constraints |
|---|---|---|
| `institution` | CharField(160) | Required |
| `degree` | CharField(160) | Required |
| `field_of_study` | CharField(160) | Blank |
| `location` | CharField(120) | Blank |
| `start_date` | DateField | Required |
| `end_date` | DateField | Nullable, blank |
| `is_current` | BooleanField | Default false |
| `description` | TextField | Blank |
| `order` | PositiveSmallIntegerField | Default 0 |
| `created_at`, `updated_at` | DateTimeField | Auto |

Validation:

- `end_date >= start_date` when both exist.
- `is_current=True` requires `end_date` to be empty.
- For month-level precision, the admin stores the first day of the month.

Ordering: `["order", "-start_date"]`. Index on `(order, -start_date)`.

### 4.8 Experience

One model covers work, internships, training, and technical activities. The
`kind` field distinguishes them instead of four near-identical tables.

| Field | Type | Constraints |
|---|---|---|
| `kind` | CharField(16) | Choices: `work`, `internship`, `training`, `activity` |
| `role` | CharField(160) | Required |
| `organization` | CharField(160) | Required |
| `location` | CharField(120) | Blank |
| `start_date` | DateField | Required |
| `end_date` | DateField | Nullable, blank |
| `is_current` | BooleanField | Default false |
| `description` | TextField | Required |
| `highlights` | JSONField(default=list) | List of strings, max 8 items |
| `order` | PositiveSmallIntegerField | Default 0 |
| `created_at`, `updated_at` | DateTimeField | Auto |

Validation:

- `end_date >= start_date` when both exist.
- `is_current=True` requires `end_date` to be empty.
- If no records exist, the About page hides the section. No employment history
  is invented.

Ordering: `["order", "-start_date"]`. Index on `(order, -start_date)`.

### 4.9 CVDocument

| Field | Type | Constraints |
|---|---|---|
| `title` | CharField(120) | Required |
| `slug` | SlugField | Unique |
| `description` | TextField | Required |
| `target_role` | CharField(120) | Required; e.g. "Backend Developer" |
| `file` | FileField | Required, PDF only, `upload_to="cvs/"` |
| `version` | CharField(20) | Required; e.g. "1.2" |
| `is_active` | BooleanField | Default true |
| `order` | PositiveSmallIntegerField | Default 0 |
| `created_at`, `updated_at` | DateTimeField | Auto; `updated_at` is "last updated" |

Validation:

- Extension must be `.pdf`, content type `application/pdf`, size at most 5 MB,
  and the first bytes must be `%PDF-`.
- Replacing a file does not overwrite another record's path.
- Inactive CVs are hidden from the public list and download endpoint.

Ordering: `["order", "title"]`. Index on `(is_active, order)`.

## 5. Upload validation

| Asset | Types | Max size | Checks |
|---|---|---|---|
| Profile portrait | jpg, png, webp | 2 MB | Extension, content type, Pillow verify, dimensions <= 6000x6000 |
| Project cover | jpg, png, webp | 3 MB | Same as portrait |
| Project gallery | jpg, png, webp | 3 MB | Same as portrait |
| Certificate file | jpg, png, webp, pdf | 5 MB | Type-specific validator |
| CV PDF | pdf | 5 MB | Extension, content type, `%PDF-` header |

Server limits:

- Django `FILE_UPLOAD_MAX_MEMORY_SIZE` and `DATA_UPLOAD_MAX_MEMORY_SIZE` set to
  6 MB.
- Caddy `request_body max_size 6MB` on upload-capable admin routes.
- SVG uploads are rejected. SVG is executable content and is not needed.

## 6. Admin configuration

| Model | Search | Filters | Inline / actions |
|---|---|---|---|
| Profile | - | - | Singleton, no add/delete |
| SocialLink | label, url | platform, is_active | `order` editable |
| ContactSubmission | name, email, subject | is_read, created_at | Read-only fields, mark read/unread action |
| SkillCategory | name | - | `order` editable |
| Skill | name, category | category | `order` editable |
| ProjectCategory | name | - | `order` editable |
| Project | title, tagline, tech_stack | category, is_featured, year | ProjectImage inline, `order` editable |
| Certification | title, issuer | issuer, is_featured, issue_date | `order` editable, file link |
| Education | institution, degree | is_current | `order` editable |
| Experience | role, organization | kind, is_current | `order` editable |
| CVDocument | title, target_role, version | is_active | `order` editable, file link |

All slug fields use `prepopulated_fields`. `created_at` and `updated_at` are
read-only. Admin list pages use `list_select_related` where a foreign key is
displayed.

## 7. Data integrity rules

- A project must always have a category. Deleting a category is blocked while
  projects reference it.
- A skill must always have a category. The same skill name cannot repeat inside
  one category.
- A project image belongs to exactly one project and is deleted with it.
- The profile never has more than one row.
- Dates are ordered and "current" records cannot have an end date.
- Public API responses never include inactive CVs or inactive social links.
- No field stores a percentage, score, rating, or invented metric.

## 8. Migration plan

1. Create `core` and `portfolio` apps.
2. Add models with `makemigrations`.
3. Add validators and constraints before the first migration in Phase 2.
4. Create the first superuser manually after migration.
5. Load content through Django Admin. No fixture file contains invented data.
6. Future schema changes follow normal migrations; no manual SQL.
