import { describe, it, expect } from "vitest";
import { searchProducts } from "../src/search.js";

describe("search", () => {
  it("finds products by part of the name", () => {
    expect(searchProducts("beanie").map((p) => p.id)).toEqual(["p-102"]);
  });

  it("returns nothing for an empty query", () => {
    expect(searchProducts("  ")).toEqual([]);
  });
});
