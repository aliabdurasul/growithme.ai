import { describe, it, expect } from "vitest";
import { isValidTransition, APPROVAL_TRANSITIONS, invalidateApproval } from "../index";
import type { ContentProjectStatus } from "../index";

describe("Approval State Machine", () => {
  it("allows valid transitions", () => {
    expect(isValidTransition("draft", "ready_for_generation")).toBe(true);
    expect(isValidTransition("generated", "awaiting_approval")).toBe(true);
    expect(isValidTransition("awaiting_approval", "approved")).toBe(true);
    expect(isValidTransition("approved", "publishing")).toBe(true);
    expect(isValidTransition("publishing", "published")).toBe(true);
  });

  it("rejects invalid transitions", () => {
    expect(isValidTransition("draft", "published")).toBe(false);
    expect(isValidTransition("draft", "approved")).toBe(false);
    expect(isValidTransition("published", "draft")).toBe(false);
    expect(isValidTransition("failed", "approved")).toBe(false);
  });

  it("allows retry from failed", () => {
    expect(isValidTransition("failed", "draft")).toBe(true);
  });

  it("allows resubmission from rejected", () => {
    expect(isValidTransition("rejected", "draft")).toBe(true);
  });

  it("defines all expected states", () => {
    const expected: ContentProjectStatus[] = [
      "draft",
      "ready_for_generation",
      "processing",
      "generated",
      "awaiting_approval",
      "approved",
      "publishing",
      "published",
      "failed",
      "rejected",
    ];
    expect(Object.keys(APPROVAL_TRANSITIONS).sort()).toEqual(expected.sort());
  });

  it("invalidates approval when asset version changes", () => {
    const project = {
      id: "proj-1",
      businessId: "biz-1",
      productId: "prod-1",
      status: "approved" as ContentProjectStatus,
      headline: "Test Headline",
      caption: "Test Caption",
      cta: "Shop Now",
      approvedBy: "user-1",
      approvedAt: new Date(),
      approvedAssetVersion: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = invalidateApproval(project, 2);

    expect(result.status).toBe("draft");
    expect(result.approvedBy).toBeUndefined();
    expect(result.approvedAt).toBeUndefined();
    expect(result.approvedAssetVersion).toBe(2);
  });

  it("keeps approval valid when asset version unchanged", () => {
    const project = {
      id: "proj-1",
      businessId: "biz-1",
      productId: "prod-1",
      status: "approved" as ContentProjectStatus,
      headline: "Test Headline",
      caption: "Test Caption",
      cta: "Shop Now",
      approvedBy: "user-1",
      approvedAt: new Date(),
      approvedAssetVersion: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = invalidateApproval(project, 1);

    expect(result.status).toBe("approved");
    expect(result.approvedBy).toBe("user-1");
    expect(result.approvedAt).toBeDefined();
  });
});
