import { describe, expect, it } from "vitest";
import { pickForeignReviewQueue } from "./foreignReviewQueue";

describe("pickForeignReviewQueue", () => {
  const base = {
    reviewLevel: 1,
    intervalDays: 1,
    lastReviewedOn: null as string | null,
  };

  it("excludes words created today", () => {
    const picked = pickForeignReviewQueue(
      [{ id: "a", createdOn: "2026-03-01", ...base }],
      "2026-03-01",
    );
    expect(picked.totalCount).toBe(0);
  });

  it("includes new words created before today", () => {
    const picked = pickForeignReviewQueue(
      [{ id: "a", createdOn: "2026-02-28", ...base }],
      "2026-03-01",
    );
    expect(picked.newCount).toBe(1);
    expect(picked.items).toBeUndefined();
    expect(picked.newItems[0]?.id).toBe("a");
  });

  it("includes failed words not reviewed today", () => {
    const picked = pickForeignReviewQueue(
      [
        {
          id: "a",
          createdOn: "2026-02-01",
          reviewLevel: 1,
          intervalDays: 1,
          lastReviewedOn: "2026-02-28",
        },
      ],
      "2026-03-01",
    );
    expect(picked.dueCount).toBe(1);
    expect(picked.failedDue).toHaveLength(1);
  });

  it("excludes failed words reviewed today", () => {
    const picked = pickForeignReviewQueue(
      [
        {
          id: "a",
          createdOn: "2026-02-01",
          reviewLevel: 1,
          intervalDays: 1,
          lastReviewedOn: "2026-03-01",
        },
      ],
      "2026-03-01",
    );
    expect(picked.failedDue).toHaveLength(0);
  });

  it("includes successful words when due", () => {
    const picked = pickForeignReviewQueue(
      [
        {
          id: "a",
          createdOn: "2026-02-01",
          reviewLevel: 2,
          intervalDays: 3,
          lastReviewedOn: "2026-02-28",
        },
      ],
      "2026-03-03",
    );
    expect(picked.successfulDue).toHaveLength(1);
  });
});