# Product Specification — NEXORA

**Version:** 1.0 (MVP)  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Overview

NEXORA is a mobile-first AI Marketing SaaS for small and medium-sized businesses. It enables business owners to create vertical promotional videos from product photographs, generate AI-powered marketing copy, and publish to Instagram professional accounts — only after explicit user approval.

## 2. Target Users

- Small business owners (retail, e-commerce, restaurants, services, artisans)
- Marketing freelancers managing SMB accounts
- Non-technical users who need professional marketing content without a design team

## 3. Core Features (MVP)

### 3.1 User Registration & Authentication
- Email/password registration and login
- Password reset
- User profile management

### 3.2 Business Profile
- Business name, category, description, website
- Business logo upload
- Contact information

### 3.3 Instagram Connection
- OAuth connection to Instagram professional accounts via official Meta API
- Account discovery (list connected professional accounts)
- Token storage (encrypted, server-side)
- Account refresh/reconnection

### 3.4 Product Management
- Product photograph upload (validation: type, size, dimensions)
- Product title, description, price
- Product image library

### 3.5 AI Marketing Copy Generation
- Advertising headline generation
- Caption/description generation
- Suggested call-to-action
- Product description assistance (from photo + business context)
- Demo/manual mode when no AI API key is configured

### 3.6 Video Generation (FFmpeg-based)
- Photo-to-vertical-video conversion (9:16, 1080x1920 MP4)
- Motion effects (zoom, pan)
- Text overlays (headline, caption, CTA)
- Subtitles
- Business logo watermark
- Optional licensed music track
- Intro and outro cards
- Preview image generation
- Processing status tracking
- Error reporting

### 3.7 Preview & Approval
- Video preview before publishing
- Explicit approve/reject action
- Approval record: user ID, content ID, asset version, timestamp
- Re-submission required if asset changes after approval

### 3.8 Publishing
- Publish approved video to Instagram via official Meta API
- Publishing result recording (success/failure, post ID, error details)
- Publishing history

## 4. User Roles

| Role | Permissions |
|------|-------------|
| Business Owner | Full access to own business data |
| Team Member (future) | Scoped access per business |
| Admin (future) | Platform-wide administrative access |

MVP supports only Business Owner (self-registration).

## 5. Platforms (MVP)

- **Web PWA** (React + Vite + TypeScript) — current platform
- Future: Native Android/iOS via React Native + Expo (architecture prepared, not built)

## 6. Out of Scope (MVP)

- TikTok integration
- Automatic publishing without approval
- Advertising budget management
- Complex CRM
- Generative video AI (Kling, Runway, Veo)
- Multi-agent orchestration
- Paid infrastructure (auto-activated)
- Native mobile apps (Phase 0)
- Personal Instagram accounts

## 7. Success Metrics (MVP)

- User can complete full workflow: register → business profile → connect Instagram → upload product → generate copy → generate video → preview → approve → publish → view result
- Video generated is valid MP4, 9:16, 1080x1920
- Publishing succeeds via real Meta API
- Zero paid services required for local demo

## 8. Assumptions (Unverified)

- Meta API allows video publishing to Instagram professional accounts via server-to-server API (requires app review for production)
- FFmpeg is available on the media worker host (Windows in local dev)
- Business owners have product photographs ready to upload
- Users are willing to explicitly approve content before publishing
