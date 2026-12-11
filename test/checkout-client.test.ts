import { describe, it, expect, vi } from "vitest";
import { submitCheckout } from "../public/checkout-client.js";

const input = { customerId: "c1", paymentToken: "tok" };
const respond = (status: number, body: unknown = {}) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status }));

describe("submitCheckout", () => {
  it("returns success with the order only for 201", async () => {
    const order = { id: "o-1" };
    expect(await submitCheckout(respond(201, order), "cart1", input)).toEqual({ status: "success", order });
  });

  it("posts to the cart checkout endpoint with the customer and token", async () => {
    const fetchFn = respond(201, {});
    await submitCheckout(fetchFn, "cart1", input);
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/carts/cart1/checkout");
    expect(JSON.parse(init.body as string)).toEqual(input);
  });

  it.each([
    ["402", () => respond(402, { error: "payment_failed" })],
    ["500", () => respond(500)],
    ["200 {ok:true}", () => respond(200, { ok: true })],
    ["rejected fetch", () => vi.fn(async () => { throw new TypeError("network"); })],
    ["non-JSON 201 body", () => vi.fn(async () => new Response("<html>", { status: 201 }))],
  ])("returns error for %s", async (_name, make) => {
    expect(await submitCheckout(make(), "cart1", input)).toEqual({ status: "error" });
  });
});
