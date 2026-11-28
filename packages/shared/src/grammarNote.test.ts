import { describe, expect, it } from "vitest";
import { reorderByIndex } from "./grammarNote";

describe("reorderByIndex", () => {
  it("moves an item within the list", () => {
    expect(reorderByIndex(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
    expect(reorderByIndex(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
  });

  it("returns the same list for invalid indexes", () => {
    const items = ["a", "b"];
    expect(reorderByIndex(items, 0, 0)).toBe(items);
    expect(reorderByIndex(items, -1, 1)).toBe(items);
  });
});