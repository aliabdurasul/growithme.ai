# Social Integration — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Platform

**MVP:** Instagram professional accounts via official Meta API  
**Not supported:** Personal Instagram accounts, TikTok

---

## 2. Integration Adapter Interface

```
interface ISocialAdapter {
  // OAuth
  getAuthorizationUrl(state: string): Promise<string>
  exchangeCodeForToken(code: string, state: string): Promise<SocialTokenResult>

  // Account discovery
  discoverAccounts(accessToken: string): Promise<SocialAccount[]>

  // Publishing
  publishVideo(accountId, videoUrl, caption, idempotencyKey): Promise<PublishResult>
  getPublishStatus(publishId): Promise<PublishStatus>

  // Token management
  refreshToken(refreshToken: string): Promise<SocialTokenResult>
  revokeToken(accessToken: string): Promise<void>
}
```

Separated concerns:
- OAuth authorization
- Callback processing
- Token storage (encrypted)
- Account discovery
- Publishing
- Publishing status
- Error handling

---

## 3. Adapters

| Adapter | Mode | Use |
|---------|------|-----|
| `MetaInstagramAdapter` | Production | Real Meta API calls |
| `MockInstagramAdapter` | Development/Demo | Simulates responses without real API |

Mock mode clearly distinguished from production:
- UI badge: "DEMO MODE — No real Instagram connection"
- Log prefix: `[MOCK]`
- No real OAuth, no real publishing

---

## 4. Meta Permissions Required

| Permission | Purpose |
|------------|---------|
| instagram_basic | Read Instagram profile |
| instagram_content_publish | Publish media to Instagram |
| pages_show_list | List Facebook Pages |
| pages_manage_posts | Publish as Page |
| instagram_manage_insights | (Future) analytics |

**App Review:** Required for production use of `instagram_content_publish` and `pages_manage_posts`. MVP can operate in Meta Development Mode with limited test users.

---

## 5. Token Handling

- Access tokens encrypted at rest (server-side)
- Tokens never in browser localStorage for social accounts
- Token refresh handled server-side
- Expired tokens trigger reconnection flow

---

## 6. Publishing Rules

- Never publish without a persisted `publishing_approvals` record
- Idempotency key used on every publish request (prevents duplicate posts)
- Publishing only to connected professional Instagram accounts
- Publishing result recorded (success/failure, post ID, error)

---

## 7. Mock Adapter Behavior

- `getAuthorizationUrl()` returns a fake URL with demo state
- `exchangeCodeForToken()` returns a mock token
- `discoverAccounts()` returns mock professional accounts
- `publishVideo()` returns success after simulated delay
- Clearly marked as mock in all responses

---

## 8. Error Handling

| Error | Meaning | Action |
|-------|---------|--------|
| OAuth cancelled | User cancelled auth | Redirect to dashboard with error |
| State mismatch | CSRF detected | Abort, log security event |
| No professional accounts | User has only personal account | Error: professional account required |
| Token expired | Access token invalid | Trigger reconnection |
| API rate limited | Meta API limit | Retry with backoff |
| Publish failed | Meta rejected content | Record failure, notify user |

---

## 9. Assumptions (Unverified)

- Meta API allows server-to-server video publishing to Instagram professional accounts
- Production app review will be granted for required permissions
- Development Mode sufficient for MVP pilot with limited test users
- Video file accessible via public/signed URL for Meta API ingestion
