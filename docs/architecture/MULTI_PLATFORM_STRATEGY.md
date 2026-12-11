# Multi-Platform Strategy — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Platforms

| Platform | Status | Technology |
|----------|--------|------------|
| Web PWA | Current (MVP) | React + Vite + TypeScript |
| Native Android | Future | React Native + Expo (preferred) |
| Native iOS | Future | React Native + Expo (preferred) |

---

## 2. Architecture for Multi-Platform

The backend must serve multiple clients without modification. Key principles:

### 2.1 Client-Agnostic Backend

- REST API served via Supabase Edge Functions
- No web-specific assumptions in API contracts
- Authentication via Supabase Auth (works on web + mobile)
- Media worker produces MP4 files accessible via URL (client-agnostic)

### 2.2 Shared TypeScript Packages

These packages are consumable by both web (React) and future mobile (React Native):

- `packages/domain` — entities, business rules, state machine
- `packages/contracts` — API types, DTOs
- `packages/validation` — Zod schemas
- `packages/api-client` — typed fetch client (adapter pattern for platform HTTP)
- `packages/config` — environment, feature flags
- `packages/ui-tokens` — design tokens (colors, spacing, typography)

### 2.3 Platform-Specific Code Rule

- **Shared packages must not import** browser-only APIs (`window`, `document`, `localStorage`, `navigator`)
- **Shared packages must not import** Node-only APIs (`fs`, `child_process`, `path`)
- Platform-specific adapters wrap these behind interfaces defined in shared packages
- Example: `api-client` defines an `IHttpClient` interface; web provides `fetch`-based implementation, mobile provides `axios` or `expo`-based implementation

---

## 3. Web PWA (Current)

- Built with React + Vite
- Vite PWA plugin for offline support and installability
- Deployable to Vercel, Netlify, or static host
- Uses Supabase browser client for auth + data
- UI tokens consumed via Tailwind CSS config

---

## 4. Future Mobile (React Native + Expo)

- Not built in Phase 0
- Architecture prepared: shared packages usable without modification
- API client adapter needed for React Native HTTP
- Supabase has React Native-compatible client
- Media assets (videos) delivered via URL, playable in native video components

---

## 5. Separation of Concerns

```
┌─────────────────────────────────────────┐
│  UI Layer (React web / React Native)    │  ← Platform-specific
├─────────────────────────────────────────┤
│  Application / Use Cases                │  ← Shared (packages/application)
├─────────────────────────────────────────┤
│  Domain / Business Rules                │  ← Shared (packages/domain)
├─────────────────────────────────────────┤
│  API Contracts + Validation             │  ← Shared (packages/contracts, validation)
├─────────────────────────────────────────┤
│  API Client (adapter per platform)      │  ← Interface shared, impl per platform
├─────────────────────────────────────────┤
│  Infrastructure (Supabase, Meta, FFmpeg)│  ← Server-side, client-agnostic
└─────────────────────────────────────────┘
```

---

## 6. What NOT to Do

- ❌ Do not put React component code in shared packages
- ❌ Do not couple business logic to web UI components
- ❌ Do not assume `window` or `document` in shared code
- ❌ Do not build native app in Phase 0 (architecture only)

---

## 7. Migration Path to Mobile

1. Shared packages already exist (domain, contracts, validation, config, api-client interface)
2. Add React Native HTTP adapter for api-client
3. Build mobile UI using shared ui-tokens
4. Connect to same Supabase backend
5. Media worker unchanged (produces MP4 URLs)
