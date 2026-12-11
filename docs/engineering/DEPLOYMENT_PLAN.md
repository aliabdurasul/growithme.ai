# Deployment Plan — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Deployment Philosophy

- **No public deployment in Phase 0** — local development only
- Web application independently deployable
- Media worker independently executable
- No Docker mandatory for local development
- Supabase as backend (can be Supabase Cloud or self-hosted)

---

## 2. Web Application Deployment

The web PWA is a static React build (Vite). Deployable to:

- Vercel (recommended for simplicity)
- Netlify
- GitHub Pages
- Any static host or self-hosted server

Build command: `npm run build` (workspace root) or `npm run build` in `apps/web`

Output: `apps/web/dist`

Environment variables needed at build time:
- `NEXORA_SUPABASE_URL`
- `NEXORA_SUPABASE_ANON_KEY`
- `NEXORA_ENABLE_MOCK_SOCIAL`

---

## 3. Media Worker Deployment

Standalone Node.js process. Can run:

- Locally on developer machine (Windows, macOS, Linux)
- On a server/VPS as a background process
- As a Supabase Edge Function (future optimization)

Requirements:
- Node.js installed
- FFmpeg installed on host
- Environment variables configured

---

## 4. Supabase Backend

- Supabase Cloud project (free tier for MVP pilot)
- Or self-hosted Supabase (Docker) — not mandatory for Phase 0
- Migrations applied via Supabase CLI or SQL editor
- Edge Functions deployed via `supabase functions deploy`

---

## 5. Environment Variables by Environment

| Variable | Local | Production |
|----------|-------|------------|
| NEXORA_SUPABASE_URL | local Supabase | production Supabase |
| NEXORA_SUPABASE_ANON_KEY | local anon key | production anon key |
| NEXORA_SUPABASE_SERVICE_ROLE_KEY | not used locally | server-only |
| NEXORA_AI_PROVIDER | mock | mock or openai |
| NEXORA_ENABLE_MOCK_SOCIAL | true | false (after app review) |
| NEXORA_META_APP_ID | test app id | production app id |
| NEXORA_ENABLE_PAID_AI | false | false (opt-in) |

---

## 6. Deployment Checklist (Future)

- [ ] Build passes: `npm run build`
- [ ] Typecheck passes: `npm run typecheck`
- [ ] Tests pass: `npm test`
- [ ] Environment variables configured
- [ ] Supabase migrations applied
- [ ] RLS policies enabled
- [ ] Web app deployed to static host
- [ ] Media worker running with FFmpeg
- [ ] OAuth redirect URIs configured in Meta app

---

## 7. Rollback

- Static host: previous deployment version
- Supabase: migration rollback SQL
- Media worker: restart previous version
