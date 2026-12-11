# Environment Variables — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Rules

- `.env.example` contains **placeholder values only** — no real credentials
- `.env.local` is gitignored — contains actual local values
- No real secrets committed to repository
- Supabase service-role key and AI API keys are **server-only**
- All optional paid services have explicit `NEXORA_ENABLE_*` flags

## 2. .env.example (Template)

```
# ============================================
# Supabase (Required)
# ============================================
# Get these from your Supabase project settings > API
NEXORA_SUPABASE_URL=https://your-project-ref.supabase.co
NEXORA_SUPABASE_ANON_KEY=your-anon-key-here
# Service-role key: SERVER-ONLY, never in browser
NEXORA_SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# ============================================
# Media Worker
# ============================================
NEXORA_FFMPEG_PATH=ffmpeg
NEXORA_WORKER_PORT=3001

# ============================================
# AI Provider (Optional — app works in demo mode without)
# ============================================
NEXORA_AI_PROVIDER=mock
NEXORA_OPENAI_API_KEY=sk-your-openai-key-here

# ============================================
# Meta / Instagram (Required for publishing)
# ============================================
NEXORA_META_APP_ID=your-meta-app-id
NEXORA_META_APP_SECRET=your-meta-app-secret
NEXORA_META_REDIRECT_URI=http://localhost:5173/auth/callback

# ============================================
# Feature Flags
# ============================================
NEXORA_ENABLE_MOCK_SOCIAL=true
NEXORA_ENABLE_PAID_AI=false
NEXORA_ENABLE_PAID_VIDEO=false

# ============================================
# Logging
# ============================================
NEXORA_LOG_LEVEL=info
```

## 3. Variable Reference

| Variable | Required | Scope | Default | Description |
|----------|----------|-------|---------|-------------|
| NEXORA_SUPABASE_URL | Yes | Web + Worker | — | Supabase project URL |
| NEXORA_SUPABASE_ANON_KEY | Yes | Web + Worker | — | Supabase anon key (public) |
| NEXORA_SUPABASE_SERVICE_ROLE_KEY | No | Server only | — | Supabase service-role key (secret) |
| NEXORA_FFMPEG_PATH | Yes | Worker only | `ffmpeg` | Path to FFmpeg binary |
| NEXORA_AI_PROVIDER | No | Server | `mock` | AI provider: mock, openai, anthropic |
| NEXORA_OPENAI_API_KEY | No | Server | — | OpenAI API key |
| NEXORA_META_APP_ID | No | Web + Server | — | Meta App ID |
| NEXORA_META_APP_SECRET | No | Server only | — | Meta App Secret |
| NEXORA_META_REDIRECT_URI | No | Web | `http://localhost:5173/auth/callback` | OAuth redirect URI |
| NEXORA_ENABLE_MOCK_SOCIAL | No | All | `true` | Use mock Instagram adapter |
| NEXORA_ENABLE_PAID_AI | No | All | `false` | Enable paid AI provider |
| NEXORA_ENABLE_PAID_VIDEO | No | All | `false` | Enable paid video processing |
| NEXORA_LOG_LEVEL | No | All | `info` | Log level: debug, info, warn, error |

## 4. Loading Strategy

- `packages/config` loads and validates environment variables with Zod
- Missing required variables → clear error at startup
- Invalid values → validation error with field details
- Defaults applied for optional variables

## 5. Feature Flag Behavior

| Flag | false (default) | true |
|------|----------------|------|
| NEXORA_ENABLE_MOCK_SOCIAL | Real Meta API (requires app credentials) | Mock adapter (no real connection) |
| NEXORA_ENABLE_PAID_AI | Mock AI provider (demo mode) | Paid AI provider (OpenAI, etc.) |
| NEXORA_ENABLE_PAID_VIDEO | FFmpeg only | Paid video services (not used in MVP) |
