# growithme.ai → NEXORA

**NEXORA** is a mobile-first AI Marketing SaaS for small and medium-sized businesses. Turn product photographs into vertical promotional videos with AI-generated marketing copy, and publish to Instagram professional accounts — only after explicit user approval.

---

## 📖 System Constitution

All project decisions, architecture, and standards are defined in **[SYSTEM_BIBLE.md](./SYSTEM_BIBLE.md)**. This is the authoritative project constitution. Every implementation task must conform to it.

---

## 📁 Project Structure

```
apps/
  web/          # React PWA — independently deployable
  worker/       # FFmpeg media worker — independently executable
packages/
  domain/       # Domain entities, business rules, state machine
  application/  # Application / use-case logic
  contracts/    # Shared API types, DTOs
  api-client/   # Typed API client
  validation/   # Zod validation schemas
  config/       # Shared configuration
  ui-tokens/    # Design tokens
supabase/
  migrations/   # Numbered SQL migrations
  functions/    # Edge Functions
  seed/         # Dev seed data
docs/
  product/      # Product spec, MVP scope, user flows, roadmap
  architecture/ # System overview, tech architecture, data, API, security, etc.
  engineering/  # Implementation plan, coding standards, testing, setup, deployment, env vars
  decisions/    # ADR-001 through ADR-008
scripts/        # Dev/setup scripts
tests/          # Architecture/integration tests
```

---

## 🚀 Getting Started (Phase 0 — Foundation Complete)

### Prerequisites

- Node.js 20+
- npm 10+
- FFmpeg 6.0+ (for media worker)

### Install

```bash
npm install
copy .env.example .env.local
# Edit .env.local with your values
```

### Verify

```bash
npm run build        # Build all packages and apps
npm run typecheck    # TypeScript strict mode check
npm test             # Run all tests
npm run lint         # ESLint
npm run format       # Prettier
```

### Dev Servers

```bash
npm run dev:web      # Web PWA on http://localhost:5173
npm run dev:worker   # FFmpeg media worker
```

---

## 📚 Documentation

| Document                 | Location                                        |
| ------------------------ | ----------------------------------------------- |
| System Bible             | `SYSTEM_BIBLE.md`                               |
| Product Spec             | `docs/product/PRODUCT_SPEC.md`                  |
| MVP Scope                | `docs/product/MVP_SCOPE.md`                     |
| User Flows               | `docs/product/USER_FLOWS.md`                    |
| Roadmap                  | `docs/product/ROADMAP.md`                       |
| System Overview          | `docs/architecture/SYSTEM_OVERVIEW.md`          |
| Technical Architecture   | `docs/architecture/TECHNICAL_ARCHITECTURE.md`   |
| Data Architecture        | `docs/architecture/DATA_ARCHITECTURE.md`        |
| API Design               | `docs/architecture/API_DESIGN.md`               |
| Security Architecture    | `docs/architecture/SECURITY_ARCHITECTURE.md`    |
| Multi-Platform Strategy  | `docs/architecture/MULTI_PLATFORM_STRATEGY.md`  |
| Media Pipeline           | `docs/architecture/MEDIA_PIPELINE.md`           |
| Social Integration       | `docs/architecture/SOCIAL_INTEGRATION.md`       |
| AI Provider Architecture | `docs/architecture/AI_PROVIDER_ARCHITECTURE.md` |
| Implementation Plan      | `docs/engineering/IMPLEMENTATION_PLAN.md`       |
| Coding Standards         | `docs/engineering/CODING_STANDARDS.md`          |
| Testing Strategy         | `docs/engineering/TESTING_STRATEGY.md`          |
| Development Setup        | `docs/engineering/DEVELOPMENT_SETUP.md`         |
| Deployment Plan          | `docs/engineering/DEPLOYMENT_PLAN.md`           |
| Environment Variables    | `docs/engineering/ENVIRONMENT_VARIABLES.md`     |
| ADR-001 to ADR-008       | `docs/decisions/`                               |

---

## 🏗️ Architecture Decisions (ADRs)

- **ADR-001**: Modular architecture and monorepo strategy (npm workspaces)
- **ADR-002**: Web PWA first, native mobile later
- **ADR-003**: Supabase backend
- **ADR-004**: FFmpeg media generation
- **ADR-005**: Official Meta API integration
- **ADR-006**: User approval before publishing
- **ADR-007**: AI provider abstraction
- **ADR-008**: Background media processing

---

## ⚠️ MVP Restrictions

- No generative video APIs (Kling, Runway, Veo) — FFmpeg only
- No automatic publishing without user approval
- No TikTok integration
- No advertising budget management
- No complex CRM
- No personal Instagram accounts (professional only)
- No paid services activated automatically
- No Docker mandatory for local development

---

## 📄 License

MIT License
