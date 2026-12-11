# AI Provider Architecture — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. AI Capabilities (MVP)

| Capability | Description |
|------------|-------------|
| Business description understanding | Parse business category/description for context |
| Product description assistance | Generate/improve product descriptions from photo + context |
| Advertising headline generation | Short, attention-grabbing headlines |
| Caption generation | Instagram post captions |
| Short promotional copy | Brief marketing text |
| Suggested call-to-action | "Shop Now", "Learn More", etc. |

---

## 2. Provider Abstraction

```
interface IAIProvider {
  generateHeadline(input: CopyInput): Promise<CopyOutput>
  generateCaption(input: CopyInput): Promise<CopyOutput>
  generateCta(input: CopyInput): Promise<CopyOutput>
  generateProductDescription(input: CopyInput): Promise<CopyOutput>
  getProviderName(): string
  estimateCost(tokens: number): number
}
```

- Providers replaceable without changing domain logic
- Structured outputs validated before saving (Zod schemas)
- Domain logic depends on `IAIProvider` interface, not concrete provider

---

## 3. Providers

| Provider | Mode | Use |
|----------|------|-----|
| `MockAIProvider` | Development/Demo | Returns template-based copy, no API key |
| `OpenAIProvider` (future) | Production | GPT-based copy generation |
| `AnthropicProvider` (future) | Production | Claude-based copy generation |

Mock provider behavior:
- Returns deterministic template copy based on business name/category
- No API calls, no cost
- Marked as "demo mode" in UI

---

## 4. Security

- AI API keys are server-only (Edge Functions or media worker)
- **Never** in frontend code
- Keys stored in `.env` (server), not committed
- `.env.example` contains placeholders only

---

## 5. Demo / No-Key Mode

If no AI API key is configured:
- App works in demo/manual mode
- Mock provider generates template copy
- User can manually edit copy
- No AI features blocked — just not AI-generated

---

## 6. Cost Tracking

- AI token usage tracked per organization in `usage_records`
- Estimated cost recorded per request
- Separate fixed vs variable cost tracking
- Config flag: `NEXORA_ENABLE_PAID_AI` (default: false → mock mode)

---

## 7. Structured Output

All AI responses validated with Zod before saving:

```typescript
const CopyOutputSchema = z.object({
  text: z.string().min(1).max(500),
  variants: z.array(z.string()).optional(),
  confidence: z.number().min(0).max(1).optional()
})
```

Invalid AI output → fallback to manual input or mock template, error logged.

---

## 8. Assumptions (Unverified)

- OpenAI/Anthropic API pricing stable for MVP cost estimates
- Structured JSON output from AI providers reliable enough for MVP
- No AI provider needed for core video generation (FFmpeg handles that)
