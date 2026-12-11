# Development Setup — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 20+ | Runtime |
| npm | 10+ | Package manager (workspaces) |
| FFmpeg | 6.0+ | Media worker (Windows build from gyan.dev) |
| Git | 2.0+ | Version control |
| Supabase CLI | Optional | Local Supabase emulation |

**FFmpeg installation (Windows):**
1. Download from https://ffmpeg.org/download.html (gyan.dev build recommended)
2. Extract to `C:\ffmpeg` or similar
3. Add `C:\ffmpeg\bin` to PATH
4. Verify: `ffmpeg -version`

## 2. Installation

```bash
# Clone repository
git clone https://github.com/aliabdurasul/growithme.ai.git
cd growithme.ai

# Install dependencies (npm workspaces)
npm install

# Copy environment example
copy .env.example .env.local
# Edit .env.local with your values (placeholders only in .env.example)
```

## 3. Environment Configuration

Create `.env.local` at project root:

```
# Supabase (get from your Supabase project settings)
NEXORA_SUPABASE_URL=https://your-project.supabase.co
NEXORA_SUPABASE_ANON_KEY=your-anon-key

# Media worker
NEXORA_FFMPEG_PATH=ffmpeg

# AI (optional — app works in demo mode without)
NEXORA_AI_PROVIDER=mock
NEXORA_OPENAI_API_KEY=

# Social (Meta)
NEXORA_META_APP_ID=
NEXORA_META_APP_SECRET=
NEXORA_META_REDIRECT_URI=http://localhost:5173/auth/callback

# Feature flags
NEXORA_ENABLE_MOCK_SOCIAL=true
NEXORA_ENABLE_PAID_AI=false
NEXORA_ENABLE_PAID_VIDEO=false
NEXORA_LOG_LEVEL=info
```

**Never commit `.env.local`.** `.env.example` contains placeholder values only.

## 4. Available Scripts

| Script | Purpose |
|--------|---------|
| `npm run build` | Build all packages and apps |
| `npm run dev:web` | Start web PWA dev server |
| `npm run dev:worker` | Start media worker |
| `npm run test` | Run all tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Run ESLint |
| `npm run format` | Run Prettier |
| `npm run typecheck` | TypeScript type check |

## 5. Supabase Setup

1. Create a free project at https://supabase.com
2. Get URL and anon key from project settings
3. Run migrations: `supabase db push` (if CLI installed) or apply SQL manually via Supabase SQL editor
4. Enable RLS on all tenant tables

## 6. Local Development Mode

- `NEXORA_ENABLE_MOCK_SOCIAL=true` — uses MockInstagramAdapter (no real Meta API)
- `NEXORA_AI_PROVIDER=mock` — uses MockAIProvider (no AI API key)
- Zero paid services required
- All data local to your Supabase project

## 7. Verification

```bash
# Verify build
npm run build

# Verify typecheck
npm run typecheck

# Verify tests
npm test

# Verify lint
npm run lint

# Verify FFmpeg
ffmpeg -version
```

All commands should pass with no errors before committing.
