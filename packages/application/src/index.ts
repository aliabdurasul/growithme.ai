/**
 * @nexora/application
 * Application / use-case logic for NEXORA.
 * Orchestrates domain entities + infrastructure adapters.
 * Framework-agnostic.
 */

export * from "@nexora/domain";

// Use case result type
export interface UseCaseResult<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    field?: string;
  };
}

// Mock social adapter (development/demo mode)
export class MockSocialAdapter {
  getAuthorizationUrl(state: string): Promise<string> {
    return Promise.resolve(`http://localhost:5173/auth/callback?state=${state}&mock=true`);
  }

  exchangeCodeForToken(code: string, _state: string) {
    return {
      accessToken: "mock_access_token_" + code.substring(0, 8),
      refreshToken: "mock_refresh_token",
      expiresIn: 3600,
      accountId: "mock_ig_account_123",
      accountName: "mock_business_account",
      isMock: true,
    };
  }

  discoverAccounts() {
    return [
      {
        id: "mock_ig_account_123",
        platform: "instagram",
        accountId: "17841400000000000",
        accountName: "mock_business_account",
        isActive: true,
      },
    ];
  }

  publishVideo(_accountId: string, _videoUrl: string, _caption: string, idempotencyKey: string) {
    return {
      success: true,
      instagramPostId: "mock_post_" + Date.now(),
      idempotencyKey,
      isMock: true,
      message: "Published to Instagram (mock mode)",
    };
  }

  getPublishStatus(publishId: string) {
    return {
      publishId,
      status: "published",
      isMock: true,
    };
  }

  refreshToken() {
    return {
      accessToken: "mock_refreshed_token",
      expiresIn: 3600,
    };
  }

  revokeToken() {
    return { success: true };
  }
}

// Mock AI adapter (development/demo mode)
export class MockAIProvider {
  generateHeadline(input: { businessName: string; productTitle: string }) {
    return {
      text: `Discover ${input.productTitle} from ${input.businessName}`,
      variants: [
        `New: ${input.productTitle} at ${input.businessName}`,
        `${input.productTitle} — crafted by ${input.businessName}`,
      ],
      confidence: 0.85,
    };
  }

  generateCaption(input: { businessName: string; productTitle: string }) {
    return {
      text: `Check out ${input.productTitle} from ${input.businessName}. Quality you can trust.`,
      variants: [],
      confidence: 0.8,
    };
  }

  generateCta(_input: { businessName: string }) {
    return {
      text: "Shop Now",
      variants: ["Learn More", "Buy Now", "Order Today"],
      confidence: 0.9,
    };
  }

  generateProductDescription(input: { businessName: string; productTitle: string }) {
    return {
      text: `${input.productTitle} from ${input.businessName} — premium quality for your needs.`,
      confidence: 0.75,
    };
  }

  getProviderName() {
    return "mock";
  }

  estimateCost(_tokens: number) {
    return 0;
  }
}
