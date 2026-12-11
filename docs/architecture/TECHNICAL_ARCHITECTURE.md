# Technical Architecture — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Stack Summary

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Language | TypeScript (strict) | Type safety, shared models across web + future mobile |
| Web Framework | React + Vite | Fast, PWA-capable, industry standard |
| PWA | Vite PWA plugin | Offline-capable, installable |
| Styling | Tailwind CSS | Utility-first, design token compatible |
| Backend | Supabase (Auth, Postgres, Storage, RLS) | All-in-one, minimal ops, RLS for tenant isolation |
| Media Worker | Node.js + FFmpeg | CPU-intensive video generation, isolated process |
| API | REST + Supabase Edge Functions | Simple, client-agnostic |
| Validation | Zod | Type-safe schema validation, shared client/server |
| Package Manager | npm workspaces | Already in environment, no new mandatory tool |
| AI Provider | Abstracted interface + mock | Replaceable, demo mode without API key |
| Social | Meta API adapter + mock | Official API, mock for local dev |
| Testing | Vitest | Fast, Vite-native, TypeScript-friendly |
| Linting | ESLint + TypeScript-aware | Code quality |
| Formatting | Prettier | Consistent style |

---

## 2. Monorepo Structure (npm workspaces)

```
growithme.ai/
├── apps/
│   ├── web/          # React PWA — independently deployable
│   └── worker/       # FFmpeg media worker — independently executable
├── packages/
│   ├── domain/       # Domain entities, business rules, state machine
│   ├── application/  # Use cases, application services
│   ├── contracts/    # Shared API types, DTOs
│   ├── api-client/   # Typed API client
│   ├── validation/   # Zod schemas
│   ├── config/       # Shared configuration
│   └── ui-tokens/    # Design tokens
├── supabase/
│   ├── migrations/   # Numbered SQL migrations
│   ├── functions/    # Edge Functions
│   └── seed/         # Dev seed data
├── docs/
│   ├── product/
│   ├── architecture/
│   ├── engineering/
│   └── decisions/
├── scripts/
├── tests/
├── package.json      # Root workspace config
├── tsconfig.base.json
├── .eslintrc.json
├── .prettierrc
├── .env.example
└── .gitignore
```

---

## 3. Layer Responsibilities

### UI Layer (apps/web/src)
- React components, pages, routes
- State management (React Query / Zustand / Context)
- PWA service worker setup
- **No business logic** — delegates to application layer via API client

### Application Layer (packages/application/src)
- Use cases as classes or functions
- Orchestrates domain entities + infrastructure adapters
- Transaction boundaries, validation invocation
- Framework-agnostic (no React, no Node-only APIs unless adapter)

### Domain Layer (packages/domain/src)
- Entities with business rules (not anemic models)
- Approval state machine
- Value objects (Money, Email, URL, FileSize)
- Domain events (optional, lightweight)
- **Zero infrastructure dependencies**

### Contracts Layer (packages/contracts/src)
- TypeScript interfaces/types for API requests/responses
- Shared DTOs
- Consumable by web and React Native (future)

### Validation Layer (packages/validation/src)
- Zod schemas for all API inputs
- Reusable across client and server
- Shared type inference from schemas

### API Client Layer (packages/api-client/src)
- Typed fetch wrapper
- Error parsing to typed domain errors
- Auth header injection (Supabase session)

### Config Layer (packages/config/src)
- Environment variable loading with zod validation
- Feature flags (NEXORA_ENABLE_MOCK_SOCIAL, NEXORA_ENABLE_PAID_AI, etc.)
- Mock vs production mode resolution

### UI Tokens Layer (packages/ui-tokens/src)
- Design tokens: colors, spacing, typography, breakpoints
- Consumable by web (Tailwind config) and future mobile

### Media Worker (apps/worker/src)
- Standalone Node.js process
- FFmpeg command construction and execution
- Job queue polling (Supabase or file-based)
- Output validation (MP4, dimensions, duration)
- Status callbacks to Supabase

### Infrastructure (Supabase + Edge Functions)
- Auth: email/password, OAuth providers
- PostgreSQL: multi-tenant schema, RLS
- Storage: private buckets with signed URLs
- Edge Functions: server-side secrets, OAuth callback, publishing proxy, AI proxy

---

## 4. Platform-Specific Adapter Rule

Shared packages must not import:
- Browser-only APIs: `window`, `document`, `localStorage`, `navigator`
- Node-only APIs: `fs`, `child_process`, `path`

If needed, wrap in platform-specific adapters behind interfaces defined in shared packages.

---

## 5. Communication Patterns

- Client → Supabase: direct (auth, real-time, storage signed URLs)
- Client → API client → Edge Functions: business operations
- Edge Function → Media Worker: job queue (Supabase table or Realtime)
- Media Worker → Supabase: status updates, result storage
- Edge Function → Meta API: server-to-server publishing
- Edge Function → AI provider: server-to-server copy generation
