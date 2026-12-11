# Implementation Plan — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## Phase 0 — Architecture & System Foundation (Current)

### Objectives
- Inspect repository, establish foundation
- Create SYSTEM_BIBLE.md + all documentation
- Record ADR-001 through ADR-008
- Create monorepo structure
- Configure TypeScript, npm workspaces, ESLint, Prettier
- Create .env.example, .gitignore
- Minimal skeleton code (domain models, interfaces, mock adapters)
- Build/typecheck passes
- Initial tests executed

### Deliverables
- SYSTEM_BIBLE.md at root
- docs/product/*, docs/architecture/*, docs/engineering/*
- docs/decisions/ADR-001.md through ADR-008.md
- apps/web, apps/worker, packages/* skeleton
- supabase/migrations skeleton
- Verified: `npm install`, `npm run build`, `npm test`

---

## Phase 1 — MVP Skeleton

### Objectives
- PWA shell (React + Vite + TypeScript)
- Supabase Auth integration preparation
- Business profile creation/editing
- Dashboard
- Product upload (validation)
- Mock Instagram account connection
- Content project model

### Exit Criteria
- User can register, create business, upload product, create content project (mock social)
- TypeScript strict mode passes
- Tests pass

---

## Phase 2 — Media Engine

### Objectives
- FFmpeg worker setup (Windows-compatible, no Docker)
- Photo motion template (zoom/pan)
- Captions/subtitles
- Logo and branding overlay
- MP4 preview generation
- Processing status tracking

### Exit Criteria
- FFmpeg generates valid 9:16 MP4 video from product photo + copy
- Worker runs locally on Windows

---

## Phase 3 — Meta Integration

### Objectives
- Official Meta OAuth flow
- Professional Instagram account discovery
- Encrypted token storage
- Publishing adapter interface
- Mock adapter for local development

### Exit Criteria
- Real Instagram professional account can be connected (OAuth flow)
- Account discovered and listed

---

## Phase 4 — Approval & Publishing

### Objectives
- Video preview page
- Approve/reject workflow
- Approved asset version tracking
- Publishing via Meta API
- Publishing result history
- Idempotency keys

### Exit Criteria
- User approves video, publishes to real Instagram, result recorded

---

## Phase 5 — Real Business Pilot

### Objectives
- One real business onboarded
- Real Instagram professional account
- Real product photograph
- Real video output
- Real approved publication

### Exit Criteria
- Content published to real Instagram account by real business

---

## Phase Dependencies

```
Phase 0 → Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5
```

Each phase must complete before the next begins. Phase 0 is the current focus.

---

## Reversibility

All Phase 0 decisions are reversible:
- Package manager: npm workspaces (can migrate to pnpm later)
- Backend: Supabase (can self-host or migrate)
- Media worker: FFmpeg (can add alternative renderers later)
- AI provider: abstracted (can swap providers)
