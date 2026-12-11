# MVP Scope — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. In Scope

| Category | Feature | Priority |
|----------|---------|----------|
| Auth | Email/password registration, login, logout, password reset | P0 |
| Auth | User profile (name, email, avatar) | P0 |
| Business | Create business profile (name, category, description, website, logo) | P0 |
| Business | View/edit business profile | P0 |
| Social | Connect Instagram professional account via Meta OAuth | P0 |
| Social | List connected Instagram accounts | P0 |
| Social | Disconnect/reconnect Instagram account | P0 |
| Product | Upload product photograph (validation) | P0 |
| Product | Product title, description, price | P0 |
| Product | Product image library (list/delete) | P0 |
| AI | Generate advertising headline | P0 |
| AI | Generate caption/description | P0 |
| AI | Generate call-to-action | P0 |
| AI | Demo/manual mode (no AI key) | P0 |
| Media | FFmpeg photo-to-video (9:16, 1080x1920 MP4) | P0 |
| Media | Motion effects (zoom/pan) | P0 |
| Media | Text overlays (headline, caption, CTA) | P0 |
| Media | Subtitles | P0 |
| Media | Business logo watermark | P0 |
| Media | Optional licensed music | P0 |
| Media | Intro/outro cards | P0 |
| Media | Preview image | P0 |
| Media | Processing status + error reporting | P0 |
| Workflow | Video preview | P0 |
| Workflow | Explicit approve/reject | P0 |
| Workflow | Approval record (user, content, version, timestamp) | P0 |
| Workflow | Re-approval if asset changes | P0 |
| Publish | Publish to Instagram via Meta API | P0 |
| Publish | Publish result recording | P0 |
| Publish | Publishing history | P0 |
| Data | Multi-tenant isolation (RLS) | P0 |
| Data | User → Organization → Business ownership | P0 |
| Ops | Cost tracking (AI, video, storage, bandwidth, publishing) | P1 |
| Ops | .env.example with placeholders | P0 |
| Ops | Zero-paid-service local demo mode | P0 |

---

## 2. Explicitly Out of Scope

| Feature | Reason |
|---------|--------|
| TikTok integration | MVP restriction |
| Automatic publishing | MVP restriction — user approval required |
| Advertising budget management | MVP restriction |
| Complex CRM | MVP restriction |
| Generative video AI (Kling, Runway, Veo) | MVP restriction — FFmpeg only |
| Multi-agent orchestration | MVP restriction — unnecessary complexity |
| Native Android/iOS app | Architecture prepared, not built in MVP |
| Personal Instagram accounts | Meta API requires professional accounts |
| Paid services auto-activation | Cost control principle |
| Docker mandatory for local dev | Deployment principle |
| Public deployment in Phase 0 | Local development only |

---

## 3. MVP User Journey (Happy Path)

1. User registers with email/password
2. User creates business profile
3. User connects Instagram professional account (OAuth)
4. User uploads product photograph
5. User enters product details (title, description)
6. System generates marketing copy (headline, caption, CTA)
7. System generates vertical video from photo + copy (FFmpeg)
8. User previews video
9. User approves video
10. System publishes to Instagram (Meta API)
11. System records publishing result

---

## 4. MVP Constraints

- No paid generative video services
- FFmpeg-based video production only
- No publishing without explicit user approval
- No automatic publishing
- Professional Instagram accounts only
- Web PWA is the only client in MVP
- Zero paid services required for local demo
