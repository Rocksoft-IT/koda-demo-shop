import { describe, it, expect } from "vitest";
import request from "supertest";
import { newCart, addLine, applyDiscount, selectShipping } from "../src/cart.js";
import { app } from "../src/server.js";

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

  describe("stock limits", () => {
    // p-101 has 4 in stock, p-103 has 0
    it("adds a quantity within stock", () => {
      const cart = addLine(newCart(), "p-101", 2);
      expect(cart.lines).toEqual([{ productId: "p-101", quantity: 2 }]);
    });

    it("rejects a sold-out product and leaves the cart unchanged", () => {
      const cart = newCart();
      expect(() => addLine(cart, "p-103", 1)).toThrow(/none are left/);
      expect(cart.lines).toEqual([]);
    });

    it("rejects a quantity above stock and says how many are left", () => {
      const cart = newCart();
      expect(() => addLine(cart, "p-101", 5)).toThrow(/Only 4 .* left/);
      expect(cart.lines).toEqual([]);
    });

    it("counts units already in the cart", () => {
      const cart = addLine(newCart(), "p-101", 3);
      expect(() => addLine(cart, "p-101", 2)).toThrow(/Only 1 more .* can be added/);
      expect(cart.lines).toEqual([{ productId: "p-101", quantity: 3 }]);
      expect(cart.totalCents).toBe(3 * 12900);
    });

    it("updates the line when the total reaches stock exactly", () => {
      const cart = addLine(addLine(newCart(), "p-101", 3), "p-101", 1);
      expect(cart.lines).toEqual([{ productId: "p-101", quantity: 4 }]);
    });

    it("rejects when the cart already holds all the stock", () => {
      const cart = addLine(newCart(), "p-101", 4);
      expect(() => addLine(cart, "p-101", 1)).toThrow(/already holds all 4/);
    });

    it("rejects unknown products and non-positive or fractional quantities", () => {
      const cart = newCart();
      expect(() => addLine(cart, "nope", 1)).toThrow(/Unknown product/);
      expect(() => addLine(cart, "p-100", 0)).toThrow(/Quantity/);
      expect(() => addLine(cart, "p-100", -1)).toThrow(/Quantity/);
      expect(() => addLine(cart, "p-100", 1.5)).toThrow(/Quantity/);
      expect(cart.lines).toEqual([]);
    });
  });

  describe("POST /api/carts/:id/lines", () => {
    it("answers 400 with the units left and keeps the cart unchanged", async () => {
      const ok = await request(app).post("/api/carts/c1/lines").send({ productId: "p-101", quantity: 3 });
      expect(ok.status).toBe(200);
      const rejected = await request(app).post("/api/carts/c1/lines").send({ productId: "p-101", quantity: 2 });
      expect(rejected.status).toBe(400);
      expect(rejected.body.error).toMatch(/Only 1 more/);
      const sold = await request(app).post("/api/carts/c2/lines").send({ productId: "p-103" });
      expect(sold.status).toBe(400);
      expect(sold.body.error).toMatch(/none are left/);
      const again = await request(app).post("/api/carts/c1/lines").send({ productId: "p-101", quantity: 1 });
      expect(again.status).toBe(200);
      expect(again.body.lines).toEqual([{ productId: "p-101", quantity: 4 }]);
    });
  });
});
