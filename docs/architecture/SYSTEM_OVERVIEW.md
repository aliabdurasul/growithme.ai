# System Overview — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. System Context

NEXORA is a multi-platform AI Marketing SaaS. The MVP delivers a Web PWA that connects to a Supabase backend (Auth, PostgreSQL, Storage, RLS) and a separate FFmpeg-based media worker. Publishing goes through the official Meta API to Instagram professional accounts.

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  Web PWA (React + Vite + TypeScript)                             │
│  • Registration, login                                             │
│  • Business profile                                                │
│  • Product upload                                                  │
│  • Content creation (copy + video)                                 │
│  • Preview & approval                                              │
│  • Publishing trigger                                              │
└─────────────────────────────────────────────────────────────────┘
              │ HTTPS / REST (Supabase + Edge Functions)
              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND LAYER (Supabase)                      │
│  • Auth (email/password + OAuth)                                   │
│  • PostgreSQL (multi-tenant, RLS)                                  │
│  • Storage (product photos, generated videos, preview images)      │
│  • Edge Functions (OAuth callback, publishing proxy, AI proxy)     │
└─────────────────────────────────────────────────────────────────┘
              │
   ┌──────────┴──────────┐
   ▼                     ▼
┌──────────┐    ┌──────────────────────┐
│MEDIA WORKER│    │   META API (Instagram)│
│(FFmpeg)    │    │  (official API, server-side)│
└──────────┘    └──────────────────────┘
   ▲
   │ triggered by content project events
   └──────────────────────────────────────────────────────────────┘
```

---

## 2. Component Responsibilities

### Web PWA (apps/web)
- UI layer only — no business logic
- Calls Supabase client for auth/data
- Calls API client for business operations
- Displays mock vs production mode badges
- PWA offline support (Vite PWA plugin)

### Domain Layer (packages/domain)
- Entities: Business, Product, MediaAsset, ContentProject, Video, Approval, PublishingJob
- Business rules: approval state machine, tenant ownership, video validation
- No UI, no framework dependencies

### Application Layer (packages/application)
- Use cases: register business, connect Instagram, upload product, generate copy, generate video, approve content, publish
- Orchestrates domain + infrastructure
- Framework-agnostic TypeScript

### Contracts Layer (packages/contracts)
- Shared TypeScript types and DTOs
- API request/response shapes
- Consumable by web and future mobile clients

### Validation Layer (packages/validation)
- Zod schemas for all inputs
- Shared between client and server

### API Client Layer (packages/api-client)
- Typed fetch-based client
- Consumes contracts + validation
- No browser-only assumptions unless wrapped

### Config Layer (packages/config)
- Environment variable parsing with defaults
- Feature flags for paid services
- Mock/production mode toggle

### Media Worker (apps/worker)
- Standalone Node.js process
- FFmpeg invocation
- Video generation jobs
- Status reporting back to Supabase

### Supabase
- Auth: user registration, sessions
- PostgreSQL: multi-tenant data, RLS
- Storage: file buckets (private)
- Edge Functions: server-side secrets, OAuth callback, publishing, AI proxy

### Meta API (External)
- OAuth authorization
- Instagram professional account discovery
- Video publishing
- Publishing status

---

## 3. Data Flow (Happy Path)

1. User registers → Supabase Auth → profile created
2. User creates business → Edge Function → businesses table (RLS: owner's org)
3. User connects Instagram → OAuth redirect → Meta → callback → Edge Function → encrypted token stored
4. User uploads product → Supabase Storage (signed URL) → products + media_assets tables
5. User generates copy → Edge Function (AI proxy, server-side key) → copy saved
6. User generates video → Edge Function queues job → Media Worker FFmpeg → MP4 + preview → Storage → content_projects updated
7. User previews → web PWA plays video
8. User approves → publishing_approvals record created → status: approved
9. User publishes → Edge Function → Meta API → publishing_results recorded

---

## 4. Cross-Cutting Concerns

| Concern | Implementation |
|---------|---------------|
| Authentication | Supabase Auth (JWT) |
| Authorization | RLS policies on organization_id |
| Secrets | Server-side env vars only |
| Logging | Structured JSON, server-side |
| Error handling | Typed domain errors → HTTP envelope |
| Mock vs production | Config flag, visible in UI and logs |
| Tenant isolation | RLS + application-layer scoping |
