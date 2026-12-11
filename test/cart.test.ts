import { describe, it, expect } from "vitest";
import { newCart, addLine, applyDiscount, selectShipping } from "../src/cart.js";

describe("cart", () => {
  it("adds lines and sums the subtotal", () => {
    const cart = addLine(newCart(), "p-100", 2);
    expect(cart.totalCents).toBe(9800);
  });

  it("applies a discount code", () => {
    const cart = applyDiscount(addLine(newCart(), "p-100", 2), "welcome10");
    expect(cart.discountCents).toBe(980);
    expect(cart.totalCents).toBe(8820);
  });

  it("adds shipping", () => {
    const cart = selectShipping(addLine(newCart(), "p-102", 1), "standard");
    expect(cart.totalCents).toBe(2800);
  });
});
