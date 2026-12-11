# SYSTEM BIBLE — NEXORA

**Authoritative Project Constitution**  
**Status:** Phase 0 — Foundation  
**Last Updated:** 2026-12-11  
**Owner:** Principal Software Architect, NEXORA

---

## 1. Purpose

This document is the single source of truth and governing constitution for the NEXORA project. Every implementation task, code change, architectural decision, and team discussion must conform to this document. If any other document conflicts with SYSTEM_BIBLE.md, the conflict must be identified and resolved explicitly, with SYSTEM_BIBLE.md taking precedence.

---

## 2. Product Vision

NEXORA is a mobile-first AI Marketing SaaS for small and medium-sized businesses. It helps business owners turn product photographs into vertical promotional videos with AI-generated marketing copy, and publish them to Instagram professional accounts through the official Meta API — only after explicit user approval.

### Core MVP Workflow

1. Business owner registers.
2. Business owner enters business information.
3. Business owner connects a professional Instagram account.
4. Business owner uploads a product photograph.
5. NEXORA prepares marketing copy and a creative concept.
6. NEXORA transforms the photograph into a vertical promotional video using motion effects, typography, subtitles, transitions and optional licensed music.
7. User previews the generated video.
8. User explicitly approves the content.
9. NEXORA publishes the approved content through the official Meta API.
10. NEXORA records the publishing result.

---

## 3. Product Principles

1. **User approval is mandatory.** No content is ever published without an explicit, persisted approval record.
2. **No generative video APIs.** Video production uses FFmpeg-based photo motion. No Kling, Runway, Veo, or similar generative video APIs.
3. **No automatic publishing.** Publishing only happens after user approval.
4. **PWA first, native later.** The web PWA is the current platform. Native Android/iOS via React Native + Expo is the future direction. Backend must serve both.
5. **Minimum fixed cost.** No paid services activated automatically. Zero-paid-service local demo mode must work.
6. **Tenant isolation from day one.** Every record belongs to a business/organization. RLS enforces isolation.
7. **Separation of concerns.** UI, application logic, domain rules, infrastructure, API contracts, and data access are strictly separated.
8. **Shareable core.** TypeScript domain models, validation schemas, API clients, and business logic are shared between web and future mobile clients.
9. **No unnecessary complexity.** No microservices, no multi-agent orchestration, no complex CRM, no ad budget management, no TikTok in MVP.
10. **Real pilot over theoretical scalability.** The first real business pilot matters more than infinite scale.

---

## 4. MVP Boundaries (In Scope)

- User registration and authentication (Supabase Auth)
- Business profile creation
- Instagram professional account connection via official Meta OAuth API
- Product photograph upload and validation
- AI-generated marketing copy (headlines, captions, CTAs) via abstracted AI provider
- FFmpeg-based vertical (9:16, 1080x1920) photo motion video generation
- Video preview
- Explicit user approval/reject workflow
- Publishing via official Meta API (Instagram only)
- Publishing result recording
- Multi-tenant data ownership with RLS
- Cost tracking for AI, video, storage, bandwidth, publishing

---

## 5. Non-Goals (Explicitly Out of Scope for MVP)

- No Kling, Runway, Veo, or generative video APIs
- No TikTok integration
- No automatic publishing without user approval
- No advertising budget management
- No complex CRM
- No multi-agent orchestration
- No Docker as a mandatory development dependency
- No personal Instagram accounts (professional/business accounts only)
- No paid services activated by default
- No public deployment in Phase 0
- No native mobile app in Phase 0 (architecture must support it later)

---

## 6. Technical Architecture

### High-Level

```
Client (Web PWA)  <-->  Supabase (Auth, Postgres, Storage, RLS)
                              |
                              v
                    Media Worker (FFmpeg, Node.js)
                              |
                              v
                    Meta API (Instagram publishing)
```

### Layered Architecture (per client)

```
UI Layer (React/Vite/PWA)        — apps/web/src
Application/Use-Case Layer       — packages/application/src
Domain Layer (entities, rules)   — packages/domain/src
API Contracts (shared types)     — packages/contracts/src
Validation (schemas)             — packages/validation/src
API Client (generated/shared)    — packages/api-client/src
Config                           — packages/config/src
UI Tokens                        — packages/ui-tokens/src
Infrastructure Adapters          — apps/worker/src (media), Supabase Edge Functions (social)
```

### Cross-Platform Rules

- Shared packages must not import browser-only APIs (window, document) or Node-only APIs (fs, child_process) unless wrapped in platform-specific adapters.
- Business logic must not be coupled to React web components.
- The web application must be independently deployable.
- The media worker must be independently executable.

---

## 7. Coding Standards

### Language

- TypeScript (strict mode) for all source code.
- No `any` without a documented justification comment.
- Prefer `unknown` over `any` for untyped boundaries.

### Formatting

- Prettier with default settings (2 spaces, double quotes, semicolons, trailing commas).
- ESLint with TypeScript-aware rules.

### Naming Conventions

| Element                  | Convention         | Example                               |
| ------------------------ | ------------------ | ------------------------------------- |
| Files (components)       | PascalCase         | `ContentProject.tsx`                  |
| Files (modules/utils)    | kebab-case         | `approval-state-machine.ts`           |
| Folders                  | kebab-case         | `src/components/video-preview/`       |
| Classes/Interfaces/Types | PascalCase         | `ContentProject`, `IVideoRenderer`    |
| Functions/methods        | camelCase          | `generateVideo()`, `approveContent()` |
| Constants                | UPPER_SNAKE_CASE   | `MAX_FILE_SIZE_MB`                    |
| Enum members             | PascalCase         | `VideoStatus.Generated`               |
| Database tables          | snake_case, plural | `content_projects`, `publishing_jobs` |
| Database columns         | snake_case         | `created_at`, `organization_id`       |
| Environment variables    | UPPER_SNAKE_CASE   | `NEXORA_SUPABASE_URL`                 |
| ADR files                | `ADR-NNN.md`       | `ADR-001.md`                          |

### Comments

- Explain _why_, not _what_.
- Every public API function must have a JSDoc comment.
- Mark unverified assumptions with `// ASSUMPTION:` prefix.
- Mark TODO items with `// TODO:` prefix linked to an issue.

---

## 8. Folder Structure

```
growithme.ai/
├── README.md
├── SYSTEM_BIBLE.md
├── package.json              # Root workspace config
├── tsconfig.base.json        # Base TypeScript config
├── .eslintrc.json            # ESLint config
├── .prettierrc               # Prettier config
├── .env.example              # Placeholder env values only
├── .gitignore
├── apps/
│   ├── web/                  # React + Vite PWA (independently deployable)
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── vite.config.ts
│   │   ├── index.html
│   │   └── src/
│   └── worker/               # FFmpeg media worker (independently executable)
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
├── packages/
│   ├── domain/               # Domain entities and business rules
│   ├── application/          # Application / use-case logic
│   ├── contracts/            # Shared API contracts (types, DTOs)
│   ├── api-client/           # Generated/shared API client
│   ├── validation/           # Validation schemas (Zod)
│   ├── config/               # Shared configuration
│   └── ui-tokens/            # Design tokens (colors, spacing, typography)
├── supabase/
│   ├── migrations/           # SQL migrations (numbered)
│   ├── functions/            # Supabase Edge Functions
│   └── seed/                 # Seed data (development only)
├── docs/
│   ├── product/              # PRODUCT_SPEC.md, MVP_SCOPE.md, USER_FLOWS.md, ROADMAP.md
│   ├── architecture/         # SYSTEM_OVERVIEW.md, TECHNICAL_ARCHITECTURE.md, etc.
│   ├── engineering/          # CODING_STANDARDS.md, TESTING_STRATEGY.md, etc.
│   └── decisions/            # ADR-001.md through ADR-008.md
├── scripts/                  # Dev/setup scripts (no Docker mandatory)
├── tests/                    # Root-level architecture/integration tests
```

---

## 9. Data Ownership Rules

- Every tenant-owned record must have an explicit `organization_id` or `business_id` foreign key.
- Row Level Security (RLS) must be enabled on every table containing tenant data.
- A user may belong to multiple organizations/businesses.
- A business may have multiple users with different roles.
- Supabase `auth.users` is the identity source; `profiles` table extends it.
- Never expose Supabase service-role credentials to the browser.
- Never store plaintext social access tokens in public tables. Tokens are encrypted server-side.
- All queries must be scoped to the authenticated user's organization(s).

---

## 10. Multi-Tenancy Rules

- Tenant = organization/business.
- Data isolation enforced at the database level via RLS.
- Application layer must never bypass RLS.
- Cross-tenant access is forbidden and must raise an audit event.
- No shared data between tenants except global configuration (feature flags, pricing tiers).

---

## 11. Security Rules

- **Authentication:** Supabase Auth (email/password + OAuth).
- **Authorization:** RLS policies on all tenant tables.
- **OAuth:** State parameter validation required for all OAuth flows (Meta/Instagram).
- **Token storage:** Encrypted server-side only. Never in browser localStorage for social tokens.
- **Secret handling:** Service-role keys and AI API keys are server-only. `.env.example` contains placeholders only. No real secrets committed.
- **Input validation:** All input validated via Zod schemas at API boundaries.
- **Upload validation:** File type, size, and format validation before acceptance.
- **Rate limiting:** Per-user/IP rate limiting on auth, upload, and publishing endpoints.
- **Audit events:** Auth, approval, publishing, and token access events logged.
- **Error sanitization:** Errors returned to client must not leak stack traces, internal paths, or credentials.
- **KVKK:** Architecture prepared for KVKK (Turkish Personal Data Protection Law). Compliance not claimed without legal review.
- **No logging of secrets:** Access tokens, passwords, and private credentials must never appear in logs.

---

## 12. API Design Standards

- RESTful resource-oriented design.
- Standard HTTP status codes.
- Consistent error envelope: `{ error: { code, message, details? } }`.
- ISO 8601 timestamps (UTC).
- UUIDs for primary keys (not auto-increment integers).
- Pagination: `cursor`-based or `page`/`limit` with `total` count.
- API versioning via URL path: `/api/v1/`.
- All mutating endpoints require authentication.
- Idempotency keys supported on publishing endpoints to prevent duplicate posts.

---

## 13. Error Handling

- Domain errors use typed error classes (e.g., `ValidationError`, `NotFoundError`, `ForbiddenError`, `ConflictError`).
- Application layer catches domain errors and maps to HTTP responses.
- Infrastructure errors are wrapped with context, not leaked raw.
- Unhandled errors trigger an audit event and return a generic message to the client.
- Validation errors return field-level details.

---

## 14. Logging

- Structured JSON logs.
- Log levels: error, warn, info, debug.
- Never log access tokens, passwords, or private credentials.
- Audit events: user login, account connection, content approval, publishing attempt, publishing result.
- Retention: logs retained per data retention strategy (default 90 days for operational logs).

---

## 15. Testing Requirements

- Unit tests for domain logic and validation.
- Tests for approval state machine transitions.
- Tests for tenant isolation (RLS simulation).
- Tests for media pipeline (mock FFmpeg where needed).
- Tests for mock Instagram integration.
- API contract tests.
- End-to-end tests for the core user workflow (registration → upload → generate → approve → publish).
- **Do not claim tests passed unless they were actually executed.**
- **Do not skip tests silently.**

---

## 16. AI Provider Architecture

- AI provider abstraction interface (`IAIProvider`).
- Mock provider for local tests and demo mode.
- Providers replaceable without changing domain logic.
- Structured outputs validated before saving.
- AI API keys are server-only (never in frontend).
- AI usage and estimated costs tracked per organization.
- If no AI API key exists, app works in demo/manual mode (fallback to templates/manual input).

---

## 17. Media Processing Standards

- FFmpeg-based photo motion video (no generative video APIs).
- Output: 9:16 vertical, 1080x1920 target, MP4.
- Motion/zoom/pan effects, text overlays, captions/subtitles, business logo, optional licensed music.
- Intro and outro support.
- Preview image generation.
- Processing status tracked per job.
- Error reporting per job.
- Media worker is a separate package, runnable locally on Windows without Docker.
- FFmpeg installation and verification documented. Do not assume FFmpeg is installed.
- Media provider interface for alternative renderers later.
- Generated assets and original uploads stored separately.
- File-size, duration, and format validation before processing.
- A video is "generated" only when an actual output file exists and passes validation.

---

## 18. Social Integration Rules

- MVP platform: Instagram professional accounts via official Meta API.
- Integration adapter interface separates: OAuth, callback, token storage, account discovery, publishing, status, error handling.
- Never simulate a real Instagram connection in production.
- Mock adapter for local development only.
- Mock mode clearly distinguished from production mode in UI and logs.
- Document required Meta permissions, app review requirements, and account limitations.
- Personal Instagram accounts are NOT supported (professional/business only).
- Never publish without a persisted user approval record.

---

## 19. Approval Workflow

### State Machine

```
draft → ready_for_generation → processing → generated → awaiting_approval → approved → publishing → published
                                                      ↓
                                                    rejected → draft (or awaits re-submission)
                                                      ↓
                                                    failed → draft (or awaits retry)
```

- Every transition validated.
- Approval is explicit and associated with: User ID, Content ID, Approved asset version, Approval timestamp.
- If an asset changes after approval, approval becomes invalid and must be re-requested.
- Never publish an unapproved or modified asset.
- Publishing requests must be idempotent where possible to avoid duplicate posts.

---

## 20. Cost Control

- Minimum fixed cost design.
- No paid services activated automatically.
- No hosting, API credits, subscriptions, or domains purchased in Phase 0.
- Cost tracking model for: AI text usage, video processing, storage, bandwidth, publishing, infrastructure.
- Separate fixed costs from per-customer variable costs.
- All optional paid services have an explicit configuration flag (`NEXORA_ENABLE_*`).
- Zero-paid-service local demo mode must work.

---

## 21. Deployment Principles

- Web app independently deployable (Vercel/Netlify/static host or self-hosted).
- Media worker independently executable (Node.js script).
- Supabase for backend (can be self-hosted or Supabase Cloud).
- No Docker mandatory for local development.
- Environment variables externalized (`.env.example` with placeholders).
- CI/CD not required in Phase 0; manual deployment acceptable.

---

## 22. Future Mobile Application Compatibility

- Backend exposes REST API served by Supabase Edge Functions or a lightweight Node API.
- Shared TypeScript packages (domain, contracts, validation, api-client) consumable by React Native + Expo.
- No React/web-specific code in shared packages.
- API contracts are platform-agnostic.
- Authentication via Supabase Auth (works on web and mobile).
- Media worker is client-agnostic (produces MP4 files accessible via URL).

---

## 23. Forbidden Architectural Shortcuts

- ❌ Do not couple business logic to React components.
- ❌ Do not put Supabase service-role keys or AI API keys in frontend code.
- ❌ Do not store plaintext social tokens in public/database tables accessible to clients.
- ❌ Do not publish content without a persisted approval record.
- ❌ Do not simulate real Instagram connections in production mode.
- ❌ Do not use generative video APIs (Kling, Runway, Veo, etc.).
- ❌ Do not introduce Docker as a mandatory local dependency.
- ❌ Do not introduce microservices for MVP (modular monolith + media worker).
- ❌ Do not skip RLS on tenant tables.
- ❌ Do not claim tests passed unless executed.
- ❌ Do not commit real credentials or secrets.
- ❌ Do not claim legal compliance (KVKK, GDPR, etc.) without review.

---

## 24. Definition of Done (Phase 0)

- [ ] Repository inspected and understood
- [ ] SYSTEM_BIBLE.md created at root
- [ ] All required product documents created
- [ ] All required architecture documents created
- [ ] All required engineering documents created
- [ ] ADR-001 through ADR-008 created with context/decision/alternatives/consequences/status
- [ ] Project structure created (apps/, packages/, supabase/, docs/, scripts/, tests/)
- [ ] Root package.json with npm workspaces configured
- [ ] TypeScript base config created
- [ ] ESLint and Prettier configured
- [ ] .env.example created with placeholder values only
- [ ] .gitignore created
- [ ] Minimal skeleton code (domain models, interfaces, mock adapters)
- [ ] Build/typecheck runs successfully
- [ ] Initial tests written and executed
- [ ] Phase 0 report delivered

---

## 25. Conflict Resolution

If any document conflicts with SYSTEM_BIBLE.md:

1. Identify the conflicting statements.
2. SYSTEM_BIBLE.md takes precedence.
3. Document the resolution in the conflicting document with a note: "Resolved per SYSTEM_BIBLE.md §[section]."
4. Update SYSTEM_BIBLE.md if the conflict reveals a gap.

---

**End of System Bible**
