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

  it("keeps the discount when shipping is chosen after the code is applied", () => {
    const cart = selectShipping(applyDiscount(addLine(newCart(), "p-100", 1), "WELCOME10"), "standard");
    expect(cart.discountCents).toBe(490);
    expect(cart.totalCents).toBe(4900 - 490 + 900);
  });

  it("keeps the discount when the code is applied after shipping is chosen", () => {
    const cart = applyDiscount(selectShipping(addLine(newCart(), "p-100", 1), "standard"), "WELCOME10");
    expect(cart.discountCents).toBe(490);
    expect(cart.totalCents).toBe(4900 - 490 + 900);
  });

  it("selectShipping leaves the discount code and amount unchanged", () => {
    const discounted = applyDiscount(addLine(newCart(), "p-100", 1), "WELCOME10");
    const cart = selectShipping(discounted, "express");
    expect(cart.discountCode).toBe("WELCOME10");
    expect(cart.discountCents).toBe(490);
    expect(cart.totalCents).toBe(4900 - 490 + 1900);
  });
});
