import { describe, it, expect } from "vitest";
import { createBusinessSchema, generateVideoSchema, generateCopySchema } from "../index";

describe("Validation Schemas", () => {
  describe("createBusinessSchema", () => {
    it("accepts valid input", () => {
      const result = createBusinessSchema.safeParse({
        name: "Acme Bakery",
        category: "food",
        description: "Artisan bread",
        website: "https://acme.example.com",
      });
      expect(result.success).toBe(true);
    });

    it("rejects missing name", () => {
      const result = createBusinessSchema.safeParse({
        category: "food",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0].path).toContain("name");
      }
    });

    it("rejects invalid website URL", () => {
      const result = createBusinessSchema.safeParse({
        name: "Acme",
        website: "not-a-url",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("generateVideoSchema", () => {
    it("accepts valid UUID", () => {
      const result = generateVideoSchema.safeParse({
        contentProjectId: "550e8400-e29b-41d4-a716-446655440000",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid UUID", () => {
      const result = generateVideoSchema.safeParse({
        contentProjectId: "not-a-uuid",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("generateCopySchema", () => {
    it("accepts valid copy type", () => {
      const result = generateCopySchema.safeParse({
        contentProjectId: "550e8400-e29b-41d4-a716-446655440000",
        type: "headline",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid copy type", () => {
      const result = generateCopySchema.safeParse({
        contentProjectId: "550e8400-e29b-41d4-a716-446655440000",
        type: "invalid_type",
      });
      expect(result.success).toBe(false);
    });
  });
});
