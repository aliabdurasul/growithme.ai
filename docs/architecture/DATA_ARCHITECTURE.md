# Data Architecture — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Database

- **Engine:** PostgreSQL (via Supabase)
- **Multi-tenancy:** Organization-scoped, Row Level Security (RLS) enforced
- **Primary Keys:** UUID (`gen_random_uuid()`)
- **Timestamps:** `created_at`, `updated_at` (timestamptz, UTC)
- **Soft Deletes:** `deleted_at` (nullable) where applicable
- **No serial/auto-increment IDs** (expose UUIDs externally)

---

## 2. Schema Overview

```
auth.users (Supabase Auth, managed)
  └── profiles (1:1)

organizations
  └── organization_members (many-to-many: users ↔ organizations)
  └── businesses (1 organization → many businesses)

businesses
  └── social_accounts (connected Instagram accounts)
  └── products
  └── content_projects

products
  └── media_assets (product photos)
  └── generated_videos (output videos)

content_projects
  └── publishing_approvals (approval records)
  └── publishing_jobs (publish attempts)
  └── publishing_results (outcomes)

usage_records (AI, video, storage, bandwidth tracking per organization)
```

---

## 3. Tables

### profiles
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, references auth.users |
| email | TEXT | Not null |
| full_name | TEXT | |
| avatar_url | TEXT | |
| created_at | TIMESTAMPTZ | Default now() |
| updated_at | TIMESTAMPTZ | |

RLS: Users can read/write their own profile only.

### organizations
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| name | TEXT | Not null |
| slug | TEXT | Unique |
| owner_id | UUID | References profiles |
| created_at | TIMESTAMPTZ | Default now() |

RLS: Members of the organization can read; owners can write.

### organization_members
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| organization_id | UUID | FK, not null |
| user_id | UUID | FK (profiles), not null |
| role | TEXT | Default 'member' |
| created_at | TIMESTAMPTZ | Default now() |

RLS: Members can read their own membership; owners/admins manage.

### businesses
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| organization_id | UUID | FK, not null |
| name | TEXT | Not null |
| category | TEXT | |
| description | TEXT | |
| website | TEXT | |
| logo_url | TEXT | |
| created_at | TIMESTAMPTZ | Default now() |
| updated_at | TIMESTAMPTZ | |
| deleted_at | TIMESTAMPTZ | Nullable |

RLS: Organization members can read businesses in their org; owners can create/update/delete.

### social_accounts
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| business_id | UUID | FK (businesses), not null |
| platform | TEXT | Not null ('instagram') |
| account_id | TEXT | Not null (Instagram account ID) |
| account_name | TEXT | Not null |
| access_token_encrypted | TEXT | Not null (encrypted server-side) |
| token_expires_at | TIMESTAMPTZ | |
| is_active | Boolean | Default true |
| created_at | TIMESTAMPTZ | Default now() |

RLS: Business members read; owners manage. Token column not exposed to client queries.

### products
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| business_id | UUID | FK, not null |
| title | TEXT | Not null |
| description | TEXT | |
| price_cents | INTEGER | |
| currency | TEXT | Default 'USD' |
| created_at | TIMESTAMPTZ | Default now() |
| updated_at | TIMESTAMPTZ | |
| deleted_at | TIMESTAMPTZ | Nullable |

### media_assets
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| product_id | UUID | FK (products), not null |
| file_path | TEXT | Not null (Storage path) |
| file_type | TEXT | Not null (image/jpeg, etc.) |
| file_size_bytes | BIGINT | Not null |
| width | INTEGER | |
| height | INTEGER | |
| created_at | TIMESTAMPTZ | Default now() |

### content_projects
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| business_id | UUID | FK, not null |
| product_id | UUID | FK (products), not null |
| status | TEXT | Not null (draft, ready_for_generation, processing, generated, awaiting_approval, approved, publishing, published, failed, rejected) |
| headline | TEXT | |
| caption | TEXT | |
| cta | TEXT | |
| approved_by | UUID | FK (profiles), nullable |
| approved_at | TIMESTAMPTZ | Nullable |
| approved_asset_version | INTEGER | Default 0 |
| created_at | TIMESTAMPTZ | Default now() |
| updated_at | TIMESTAMPTZ | |

### generated_videos
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| content_project_id | UUID | FK, not null |
| file_path | TEXT | Not null (Storage path) |
| preview_path | TEXT | |
| width | INTEGER | Not null (1080) |
| height | INTEGER | Not null (1920) |
| duration_seconds | INTEGER | |
| file_size_bytes | BIGINT | |
| status | TEXT | Not null (processing, generated, failed) |
| error_message | TEXT | Nullable |
| created_at | TIMESTAMPTZ | Default now() |

### publishing_approvals
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| content_project_id | UUID | FK, not null |
| user_id | UUID | FK (profiles), not null |
| asset_version | INTEGER | Not null |
| approved_at | TIMESTAMPTZ | Default now() |
| is_valid | Boolean | Default true (invalidated if asset changes) |

### publishing_jobs
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| content_project_id | UUID | FK, not null |
| idempotency_key | TEXT | Unique |
| status | TEXT | Not null (pending, publishing, published, failed) |
| created_at | TIMESTAMPTZ | Default now() |

### publishing_results
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| publishing_job_id | UUID | FK, not null |
| instagram_post_id | TEXT | |
| status | TEXT | Not null (success, failed) |
| error_message | TEXT | Nullable |
| published_at | TIMESTAMPTZ | Nullable |
| created_at | TIMESTAMPTZ | Default now() |

### usage_records
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| organization_id | UUID | FK, not null |
| type | TEXT | Not null (ai_text, video_processing, storage, bandwidth, publishing) |
| quantity | INTEGER | Not null |
| estimated_cost_cents | INTEGER | |
| recorded_at | TIMESTAMPTZ | Default now() |

---

## 4. Storage Buckets

| Bucket | Purpose | Access |
|--------|---------|--------|
| product-photos | Original uploads | Private, signed URLs |
| generated-videos | FFmpeg output MP4 | Private, signed URLs |
| preview-images | Video preview thumbnails | Private, signed URLs |
| business-logos | Brand logos | Private, signed URLs |

---

## 5. Multi-Tenancy Enforcement

- Every tenant-owned table has `organization_id` or `business_id` FK
- RLS policies check `auth.uid()` → `profiles` → `organization_members` → `organization_id`
- Application layer never bypasses RLS
- Cross-organization queries return empty set (not error) unless explicitly authorized

---

## 6. Assumptions (Unverified)

- Supabase RLS performs adequately for MVP-scale tenant isolation
- Encrypted token storage at column level is sufficient (no separate KMS in MVP)
- Storage signed URLs provide adequate access control for media assets
