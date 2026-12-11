/**
 * @nexora/contracts
 * Shared API contracts (types, DTOs) consumable by web and future mobile clients.
 */

// Common
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

export interface ErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: Record<string, string>;
  };
}

export type IdempotencyKey = string & { __brand: "IdempotencyKey" };

// Business
export interface CreateBusinessRequest {
  name: string;
  category?: string;
  description?: string;
  website?: string;
}

export interface UpdateBusinessRequest {
  name?: string;
  category?: string;
  description?: string;
  website?: string;
}

export interface BusinessResponse {
  id: string;
  organizationId: string;
  name: string;
  category?: string;
  description?: string;
  website?: string;
  logoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// Products
export interface CreateProductRequest {
  title: string;
  description?: string;
  priceCents?: number;
  currency?: string;
}

export interface ProductResponse {
  id: string;
  businessId: string;
  title: string;
  description?: string;
  priceCents?: number;
  currency?: string;
  createdAt: string;
  updatedAt: string;
}

// Media Assets
export interface MediaAssetResponse {
  id: string;
  productId: string;
  filePath: string;
  fileType: string;
  fileSizeBytes: number;
  width?: number;
  height?: number;
  createdAt: string;
}

// Content Projects
export interface ContentProjectResponse {
  id: string;
  businessId: string;
  productId: string;
  status: string;
  headline?: string;
  caption?: string;
  cta?: string;
  approvedBy?: string;
  approvedAt?: string;
  approvedAssetVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface GenerateVideoRequest {
  contentProjectId: string;
}

export interface GenerateVideoResponse {
  jobId: string;
  status: string;
  estimatedSeconds: number;
}

export interface VideoStatusResponse {
  jobId: string;
  status: string;
  videoUrl?: string;
  previewUrl?: string;
  errorMessage?: string;
}

// AI Copy
export interface GenerateCopyRequest {
  contentProjectId: string;
  type: "headline" | "caption" | "cta" | "productDescription";
}

export interface GenerateCopyResponse {
  text: string;
  variants?: string[];
  confidence?: number;
}

// Social
export interface SocialAccountResponse {
  id: string;
  platform: string;
  accountId: string;
  accountName: string;
  isActive: boolean;
  connectedAt: string;
}

export interface ConnectSocialResponse {
  authorizationUrl: string;
}

// Publishing
export interface PublishRequest {
  contentProjectId: string;
  socialAccountId: string;
}

export interface PublishResponse {
  jobId: string;
  status: string;
  idempotencyKey: string;
}

export interface PublishingResultResponse {
  id: string;
  instagramPostId?: string;
  status: "success" | "failed";
  errorMessage?: string;
  publishedAt?: string;
  createdAt: string;
}
