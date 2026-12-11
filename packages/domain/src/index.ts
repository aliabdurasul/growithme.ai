/**
 * @nexora/domain
 * Domain entities and business rules for NEXORA.
 * Zero infrastructure dependencies.
 */

// Value Objects
export type Email = string & { __brand: "Email" };
export type URL = string & { __brand: "URL" };

// Domain Errors
export class DomainError extends Error {
  constructor(
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "DomainError";
  }
}

export class ValidationError extends DomainError {
  constructor(
    message: string,
    public readonly field?: string
  ) {
    super("VALIDATION_ERROR", message);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends DomainError {
  constructor(resource: string, id: string) {
    super("NOT_FOUND", `${resource} not found: ${id}`);
    this.name = "NotFoundError";
  }
}

export class ForbiddenError extends DomainError {
  constructor(message: string) {
    super("FORBIDDEN", message);
    this.name = "ForbiddenError";
  }
}

export class ConflictError extends DomainError {
  constructor(message: string) {
    super("CONFLICT", message);
    this.name = "ConflictError";
  }
}

// Entities
export interface Organization {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  createdAt: Date;
}

export interface Business {
  id: string;
  organizationId: string;
  name: string;
  category?: string;
  description?: string;
  website?: string;
  logoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface Product {
  id: string;
  businessId: string;
  title: string;
  description?: string;
  priceCents?: number;
  currency?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface MediaAsset {
  id: string;
  productId: string;
  filePath: string;
  fileType: string;
  fileSizeBytes: number;
  width?: number;
  height?: number;
  createdAt: Date;
}

export interface ContentProject {
  id: string;
  businessId: string;
  productId: string;
  status: ContentProjectStatus;
  headline?: string;
  caption?: string;
  cta?: string;
  approvedBy?: string;
  approvedAt?: Date;
  approvedAssetVersion: number;
  createdAt: Date;
  updatedAt: Date;
}

export type ContentProjectStatus =
  | "draft"
  | "ready_for_generation"
  | "processing"
  | "generated"
  | "awaiting_approval"
  | "approved"
  | "publishing"
  | "published"
  | "failed"
  | "rejected";

export interface GeneratedVideo {
  id: string;
  contentProjectId: string;
  filePath: string;
  previewPath?: string;
  width: number;
  height: number;
  durationSeconds?: number;
  fileSizeBytes?: number;
  status: VideoStatus;
  errorMessage?: string;
  createdAt: Date;
}

export type VideoStatus = "processing" | "generated" | "failed";

export interface PublishingApproval {
  id: string;
  contentProjectId: string;
  userId: string;
  assetVersion: number;
  approvedAt: Date;
  isValid: boolean;
}

export interface PublishingJob {
  id: string;
  contentProjectId: string;
  idempotencyKey: string;
  status: PublishingJobStatus;
  createdAt: Date;
}

export type PublishingJobStatus = "pending" | "publishing" | "published" | "failed";

export interface PublishingResult {
  id: string;
  publishingJobId: string;
  instagramPostId?: string;
  status: "success" | "failed";
  errorMessage?: string;
  publishedAt?: Date;
  createdAt: Date;
}

export interface SocialAccount {
  id: string;
  businessId: string;
  platform: string;
  accountId: string;
  accountName: string;
  isActive: boolean;
  createdAt: Date;
}

// Approval State Machine
export const APPROVAL_TRANSITIONS: Record<ContentProjectStatus, ContentProjectStatus[]> = {
  draft: ["ready_for_generation"],
  ready_for_generation: ["processing"],
  processing: ["generated", "failed"],
  generated: ["awaiting_approval"],
  awaiting_approval: ["approved", "rejected"],
  approved: ["publishing", "rejected"],
  publishing: ["published", "failed"],
  published: [],
  failed: ["draft"],
  rejected: ["draft"],
} as const;

export function isValidTransition(from: ContentProjectStatus, to: ContentProjectStatus): boolean {
  return APPROVAL_TRANSITIONS[from]?.includes(to) ?? false;
}

export function invalidateApproval(
  project: ContentProject,
  newAssetVersion: number
): ContentProject {
  if (project.approvedAssetVersion !== newAssetVersion) {
    return {
      ...project,
      status: "draft",
      approvedBy: undefined,
      approvedAt: undefined,
      approvedAssetVersion: newAssetVersion,
    };
  }
  return project;
}
