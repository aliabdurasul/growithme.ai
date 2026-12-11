# Security Architecture — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Authentication

| Item | Decision |
|------|----------|
| Provider | Supabase Auth |
| Method | Email/password + OAuth (Meta/Instagram) |
| Session | JWT managed by Supabase client library |
| Registration | Email confirmation required |
| Password | Minimum 8 characters, strength validation |
| Session handling | Supabase client handles refresh/rotation |

---

## 2. Authorization

- **Row Level Security (RLS):** Enabled on every table containing tenant data
- **Policy basis:** `auth.uid()` → `profiles` → `organization_members` → `organization_id`
- **Service role:** Server-side only (Edge Functions, media worker). Never exposed to browser.
- **Anonymous access:** No tenant data accessible without authentication
- **Application layer:** Never bypasses RLS; uses `auth.uid()` context via Supabase client

---

## 3. Secret Management

| Secret | Location | Browser Exposure |
|--------|----------|------------------|
| Supabase anon key | `.env` (web) | Safe (public key) |
| Supabase service-role key | `.env` (server/Edge Functions) | Never |
| AI API key | `.env` (server only) | Never |
| Meta app secret | `.env` (server only) | Never |
| Social access tokens | Encrypted in DB column | Never (server-side decryption only) |

**Rule:** No real secrets committed. `.env.example` contains placeholder values only.

---

## 4. Social Token Handling

- Access tokens encrypted at rest (server-side encryption before DB write)
- Tokens never stored in plaintext in any table
- Tokens never sent to the browser
- Token refresh handled server-side (Edge Function)
- OAuth `state` parameter validated on callback (CSRF protection)

---

## 5. OAuth Security

- `state` parameter generated per request, stored temporarily (Redis/memory/DB), validated on callback
- Redirect URI allow-listed in Meta app settings
- Authorization code exchanged for token server-side only
- State mismatch → OAuth aborted, security event logged
- No personal Instagram accounts (professional/business accounts only)

---

## 6. Input Validation

- All API inputs validated with Zod schemas
- Validation at client (optimistic UX) and server (authoritative)
- File uploads: MIME type, file size, dimension validation before acceptance
- File type verified by magic bytes, not extension only

---

## 7. Upload Validation

| Rule | Value |
|------|-------|
| Product photo max size | 10 MB |
| Allowed types | image/jpeg, image/png, image/webp |
| Logo max size | 2 MB |
| Video output max size | 100 MB (generated, not uploaded) |

---

## 8. Rate Limiting Strategy

- Per-user/IP rate limiting on: auth endpoints, upload endpoints, publishing endpoints
- Supabase Auth provides built-in rate limiting for login/signup
- Custom rate limiting via Edge Functions for publishing (prevent duplicate posts)
- Idempotency keys on publishing endpoints as secondary protection

---

## 9. Audit Events

| Event | Triggered On |
|-------|-------------|
| user.login | Successful authentication |
| user.logout | Session termination |
| business.created | New business profile |
| instagram.connected | OAuth account connected |
| instagram.disconnected | Account disconnected |
| product.uploaded | Product photo uploaded |
| content.approved | User approves content |
| content.rejected | User rejects content |
| publishing.attempted | Publish API called |
| publishing.completed | Publish success/failure recorded |
| token.accessed | Social token decrypted for use |

---

## 10. Error Sanitization

- Errors returned to client: generic message + error code only
- Stack traces, internal paths, DB details never exposed to client
- Full error details logged server-side (without secrets)

---

## 11. Data Retention

| Data Type | Retention |
|-----------|-----------|
| Auth logs | 90 days |
| Audit events | 1 year |
| Publishing results | 1 year |
| Generated videos | Until business deletes or account closed |
| Usage records | 2 years (cost tracking) |
| Access tokens | Until revoked or expired |

---

## 12. KVKK Preparation

- Architecture designed to support KVKK (Turkish Personal Data Protection Law)
- Data minimization: only necessary fields collected
- Right to erasure: soft delete + hard delete paths
- Right to access: user can export their data
- **Compliance not claimed without legal review**

---

## 13. Logging Rules

- Structured JSON logs
- **Never** log access tokens, passwords, or private credentials
- Log levels: error, warn, info, debug
- Security events always logged at warn or error level
