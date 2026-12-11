/**
 * @nexora/validation
 * Shared Zod validation schemas.
 * Consumable by client and server.
 */

import { z } from "zod";

// Common
export const uuidSchema = z.string().uuid();
export const emailSchema = z.string().email();
export const urlSchema = z.string().url();
export const positiveIntSchema = z.number().int().positive();

// Business
export const createBusinessSchema = z.object({
  name: z.string().min(1).max(200),
  category: z.string().max(100).optional(),
  description: z.string().max(1000).optional(),
  website: z.string().url().max(500).optional(),
});

export type CreateBusinessInput = z.infer<typeof createBusinessSchema>;

// Products
export const createProductSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  priceCents: z.number().int().nonnegative().optional(),
  currency: z.string().length(3).default("USD"),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;

// Content Projects
export const generateVideoSchema = z.object({
  contentProjectId: uuidSchema,
});

export type GenerateVideoInput = z.infer<typeof generateVideoSchema>;

export const updateContentCopySchema = z.object({
  headline: z.string().max(200).optional(),
  caption: z.string().max(500).optional(),
  cta: z.string().max(100).optional(),
});

export type UpdateContentCopyInput = z.infer<typeof updateContentCopySchema>;

// AI Copy
export const generateCopySchema = z.object({
  contentProjectId: uuidSchema,
  type: z.enum(["headline", "caption", "cta", "productDescription"]),
});

export type GenerateCopyInput = z.infer<typeof generateCopySchema>;

// Social
export const connectSocialSchema = z.object({
  platform: z.literal("instagram"),
});

export type ConnectSocialInput = z.infer<typeof connectSocialSchema>;

// Publishing
export const publishSchema = z.object({
  contentProjectId: uuidSchema,
  socialAccountId: uuidSchema,
});

export type PublishInput = z.infer<typeof publishSchema>;

// File Upload
export const fileSizeSchema = z.object({
  maxSizeBytes: z.number().positive(),
});

export const allowedMimeTypesSchema = z.object({
  mimeTypes: z.array(z.string()).min(1),
});

export type FileSizeInput = z.infer<typeof fileSizeSchema>;
export type AllowedMimeTypesInput = z.infer<typeof allowedMimeTypesSchema>;
