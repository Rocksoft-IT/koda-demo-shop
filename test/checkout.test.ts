import { describe, it, expect, vi, afterEach } from "vitest";
import request from "supertest";
import { app } from "../src/server.js";
import { checkout, type PaymentProvider } from "../src/checkout.js";
import { newCart, addLine } from "../src/cart.js";

const ERROR_BODY = {
  error: "payment_failed",
  message: "The payment did not go through and no order was placed.",
};

let seq = 0;

async function cartWithLine() {
  const id = `cart-${++seq}`;
  await request(app).post(`/api/carts/${id}/lines`).send({ productId: "p-100", quantity: 2 });
  return id;
}

// A quantity of 0 returns the cart unchanged.
async function readCart(id: string) {
  return (await request(app).post(`/api/carts/${id}/lines`).send({ productId: "p-100", quantity: 0 })).body;
}

const pay = (cartId: string, customerId: string) =>
  request(app).post(`/api/carts/${cartId}/checkout`).send({ customerId, paymentToken: "tok" });

const ordersOf = async (customerId: string) => (await request(app).get("/api/orders").query({ customerId })).body;

const okFetch = () => vi.fn(async () => new Response(JSON.stringify({ id: "pay-1" }), { status: 200 }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("checkout over HTTP", () => {
  const failures: [string, () => ReturnType<typeof vi.fn>][] = [
    ["provider timeout", () => vi.fn(async () => { throw new DOMException("timed out", "TimeoutError"); })],
    ["provider down", () => vi.fn(async () => { throw new TypeError("fetch failed"); })],
    ["declined card", () => vi.fn(async () => new Response("{}", { status: 402 }))],
  ];

  for (const [name, makeFetch] of failures) {
    it(`${name}: 402 with the error, no order, cart unchanged, retry works`, async () => {
      const customer = `c-${name}`;
      const cartId = await cartWithLine();
      const before = await readCart(cartId);

      vi.stubGlobal("fetch", makeFetch());
      const res = await pay(cartId, customer);
      expect(res.status).toBe(402);
      expect(res.body).toEqual(ERROR_BODY);
      expect(await ordersOf(customer)).toEqual([]);
      expect(await readCart(cartId)).toEqual(before);

      vi.stubGlobal("fetch", okFetch());
      const retry = await pay(cartId, customer);
      expect(retry.status).toBe(201);
      expect(retry.body.lines).toEqual(before.lines);
    });
  }

  it("successful payment still returns 201 with the order and deletes the cart", async () => {
    const cartId = await cartWithLine();
    vi.stubGlobal("fetch", okFetch());
    const res = await pay(cartId, "c-success");
    expect(res.status).toBe(201);
    expect(res.body.customerId).toBe("c-success");
    expect(res.body.paymentId).toBe("pay-1");
    expect(await ordersOf("c-success")).toHaveLength(1);
    expect((await readCart(cartId)).lines).toEqual([{ productId: "p-100", quantity: 0 }]);
  });

  it("passes an abort signal to the provider so a silent provider times out", async () => {
    const cartId = await cartWithLine();
    const fetchMock = okFetch();
    vi.stubGlobal("fetch", fetchMock);
    await pay(cartId, "c-signal");
    const init = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1];
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });
});

describe("checkout()", () => {
  const cart = () => addLine(newCart(), "p-100", 1);

  it("returns null when the provider rejects", async () => {
    const provider: PaymentProvider = { charge: async () => { throw new Error("down"); } };
    expect(await checkout(cart(), "c-fake", "tok", provider)).toBeNull();
  });

  it("returns the order when the provider charges", async () => {
    const provider: PaymentProvider = { charge: async () => ({ id: "pay-9" }) };
    const order = await checkout(cart(), "c-fake-ok", "tok", provider);
    expect(order?.paymentId).toBe("pay-9");
  });
});
