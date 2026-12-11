# API Design — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Design Principles

- RESTful, resource-oriented
- Standard HTTP status codes
- Consistent error envelope
- ISO 8601 timestamps (UTC)
- UUID primary keys
- Versioned via URL path: `/api/v1/`
- All mutating endpoints require authentication
- Idempotency keys on publishing endpoints
- Shared TypeScript contracts consumable by web and future mobile clients

---

## 2. Error Envelope

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable message",
    "details": { "field": "reason" }
  }
}
```

| Code | HTTP | Meaning |
|------|------|---------|
| VALIDATION_ERROR | 400/422 | Invalid input |
| UNAUTHORIZED | 401 | Not authenticated |
| FORBIDDEN | 403 | Not authorized for resource |
| NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | State conflict (e.g., approval invalid) |
| TOO_MANY_REQUESTS | 429 | Rate limited |
| EXTERNAL_SERVICE_ERROR | 502 | Meta API / AI provider failure |
| INTERNAL_ERROR | 500 | Server error |

---

## 3. Endpoints

### Auth (Supabase Auth — direct, not proxied)
- POST /auth/v1/signup
- POST /auth/v1/login
- POST /auth/v1/logout
- POST /auth/v1/recover (password reset)

### Businesses
- GET /api/v1/businesses — list user's businesses
- POST /api/v1/businesses — create business
- GET /api/v1/businesses/:id — get business
- PATCH /api/v1/businesses/:id — update business
- DELETE /api/v1/businesses/:id — soft delete

### Products
- GET /api/v1/products — list business products
- POST /api/v1/products — create product
- GET /api/v1/products/:id — get product
- PATCH /api/v1/products/:id — update product
- DELETE /api/v1/products/:id — soft delete
- POST /api/v1/products/:id/upload — initiate photo upload (returns signed URL)

### Media Assets
- GET /api/v1/media-assets — list assets for product
- DELETE /api/v1/media-assets/:id — delete asset

### Content Projects
- GET /api/v1/content-projects — list (with filters: status, business)
- POST /api/v1/content-projects — create (draft)
- GET /api/v1/content-projects/:id — get with details (copy, video, approval)
- PATCH /api/v1/content-projects/:id — update copy (headline, caption, CTA)
- POST /api/v1/content-projects/:id/generate-video — queue video generation
- GET /api/v1/content-projects/:id/video-status — processing status

### AI Copy
- POST /api/v1/ai/copy/generate — generate headline, caption, CTA (server-side, AI key)
- GET /api/v1/ai/usage — AI usage records for organization

### Social / Instagram
- GET /api/v1/social/accounts — list connected Instagram accounts
- POST /api/v1/social/connect — initiate OAuth (returns auth URL)
- GET /api/v1/social/callback — OAuth callback (Edge Function)
- DELETE /api/v1/social/accounts/:id — disconnect

### Publishing
- POST /api/v1/publishing — publish approved content (idempotency key)
- GET /api/v1/publishing/:id — get publishing job status
- GET /api/v1/publishing — list publishing results (history)

### Approvals
- POST /api/v1/approvals — create approval record
- GET /api/v1/approvals/:id — get approval
- DELETE /api/v1/approvals/:id — revoke (invalidates)

---

## 4. Request/Response Examples

### Create Business
```http
POST /api/v1/businesses
Authorization: Bearer <jwt>

{
  "name": "Acme Bakery",
  "category": "food",
  "description": "Artisan bread and pastries",
  "website": "https://acme.example.com"
}
```

```http
HTTP/1.1 201 Created
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Acme Bakery",
    "organization_id": "org-uuid",
    "created_at": "2026-12-11T21:00:00Z"
  }
}
```

### Generate Video
```http
POST /api/v1/content-projects/:id/generate-video
Authorization: Bearer <jwt>
```

```http
HTTP/1.1 202 Accepted
{
  "data": {
    "job_id": "video-job-uuid",
    "status": "processing",
    "estimated_seconds": 60
  }
}
```

### Publish
```http
POST /api/v1/publishing
Authorization: Bearer <jwt>
Idempotency-Key: unique-publish-key-123

{
  "content_project_id": "content-uuid",
  "social_account_id": "social-uuid"
}
```

---

## 5. Pagination

```http
GET /api/v1/products?page=1&limit=20
```

```json
{
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 57,
    "has_more": true
  }
}
```

---

## 6. Content Types

- Request body: `application/json`
- Uploads: `multipart/form-data` (signed URL flow preferred for large files)
- Responses: `application/json`

---

## 7. Versioning

- Initial version: `/api/v1/`
- Breaking changes introduce `/api/v2/`
- Non-breaking changes additive within v1

---

## 8. Assumptions (Unverified)

- Supabase Edge Functions can serve as the API gateway for custom endpoints
- Realtime subscriptions (Supabase) can be used for video status polling alternative
- Signed URLs for storage are sufficient for media access control
