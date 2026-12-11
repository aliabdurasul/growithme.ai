# Roadmap — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## Phase 0 — Architecture & System Foundation (Current)

- Repository inspection
- SYSTEM_BIBLE.md creation
- All product, architecture, engineering documents
- ADR-001 through ADR-008
- Monorepo structure (apps/, packages/, supabase/, docs/, scripts/, tests/)
- npm workspaces + TypeScript configuration
- ESLint + Prettier
- .env.example with placeholders
- .gitignore
- Minimal skeleton code (domain models, interfaces, mock adapters)
- Build/typecheck verification
- Initial tests executed

**Deliverable:** Coherent, maintainable foundation ready for MVP implementation.

---

## Phase 1 — MVP Skeleton

- PWA shell (React + Vite + TypeScript)
- Authentication integration preparation (Supabase Auth)
- Business profile creation/editing
- Dashboard
- Product upload (validation)
- Mock Instagram account connection
- Content project model

**Exit Criteria:** User can register, create business, upload product, create content project (mock social).

---

## Phase 2 — Media Engine

- FFmpeg worker setup (Windows-compatible, no Docker)
- Photo motion template (zoom/pan)
- Captions/subtitles
- Logo and branding overlay
- MP4 preview generation
- Processing status tracking

**Exit Criteria:** FFmpeg generates valid 9:16 MP4 video from product photo + copy.

---

## Phase 3 — Meta Integration

- Official Meta OAuth flow
- Professional Instagram account discovery
- Encrypted token storage
- Publishing adapter interface
- Mock adapter for local development

**Exit Criteria:** Real Instagram professional account can be connected (OAuth), account discovered.

---

## Phase 4 — Approval & Publishing

- Video preview page
- Approve/reject workflow
- Approved asset version tracking
- Publishing via Meta API
- Publishing result history
- Idempotency keys

**Exit Criteria:** User approves video, publishes to real Instagram, result recorded.

---

## Phase 5 — Real Business Pilot

- One real business onboarded
- Real Instagram professional account
- Real product photograph
- Real video output
- Real approved publication

**Exit Criteria:** Content published to real Instagram account by real business.

---

## Future (Post-MVP)

- Native Android/iOS via React Native + Expo
- Team members with role-based access
- TikTok integration
- Advertising budget management
- Advanced CRM
- Scheduled publishing
- Analytics dashboard
- Multiple AI provider options
