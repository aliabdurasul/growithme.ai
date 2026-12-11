# Testing Strategy — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Test Framework

- **Vitest** — fast, Vite-native, TypeScript-friendly
- **React Testing Library** — web component tests
- **jsdom** — DOM testing environment

## 2. Test Categories

| Category | Scope | Priority |
|----------|-------|----------|
| Domain logic | Entities, business rules, state machine | P0 |
| Validation | Zod schemas | P0 |
| Approval state machine | All transitions, invalid transitions | P0 |
| Tenant isolation | RLS simulation, org-scoped queries | P0 |
| Media pipeline | FFmpeg interface, validation (mock FFmpeg) | P1 |
| Mock Instagram | Adapter behavior, mock vs production distinction | P1 |
| API contracts | Request/response shapes, error envelopes | P1 |
| End-to-end | Full workflow: register → publish | P2 |

## 3. Rules

- **Do not claim tests passed unless they were actually executed.**
- **Do not skip tests silently.**
- Every test file must have at least one passing test.
- Tests run in CI/local before merge.
- Coverage threshold: 80% for domain and validation packages (Phase 0 target).

## 4. Domain Logic Tests

- Approval state machine: valid transitions pass, invalid transitions throw
- Business rules: tenant ownership validation
- Value objects: email validation, file size limits

## 5. Validation Tests

- Zod schemas: valid input passes, invalid input fails with field-level errors
- Shared between client and server (same schema, same behavior)

## 6. Tenant Isolation Tests

- Query scoped to organization A returns only A's data
- Cross-organization access returns empty set (not error)
- RLS policy simulation: unauthenticated = no data

## 7. Media Pipeline Tests

- FFmpeg interface: `renderVideo`, `validateInput` contracts
- Output validation: dimensions, duration, format checks
- Mock FFmpeg for tests that don't require actual binary

## 8. Mock Instagram Tests

- Mock adapter returns deterministic responses
- Mock mode clearly distinguishable from production
- No real API calls in test environment

## 9. API Contract Tests

- Request/response TypeScript types match
- Error envelope shape consistent
- Idempotency key handling

## 10. End-to-End Tests (Future)

- Full workflow: register → business → connect Instagram → upload → copy → video → preview → approve → publish → result
- Run against local Supabase + mock adapters
- Not automated in Phase 0; manual verification acceptable
