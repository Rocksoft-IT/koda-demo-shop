import type { Cart } from "./cart.js";
import { createOrder, type Order } from "./orders.js";

export interface PaymentProvider {
  charge(amountCents: number, token: string): Promise<{ id: string }>;
}

export const httpPaymentProvider: PaymentProvider = {
  async charge(amountCents, token) {
    const res = await fetch(process.env.PAYMENTS_URL ?? "http://localhost:4000/charge", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ amountCents, token }),
    });
    if (!res.ok) throw new Error(`Payment failed: ${res.status}`);
    return (await res.json()) as { id: string };
  },
};

export async function checkout(
  cart: Cart,
  customerId: string,
  paymentToken: string,
  provider: PaymentProvider = httpPaymentProvider,
): Promise<Order | null> {
  if (cart.lines.length === 0) throw new Error("Cart is empty");
  try {
    const payment = await provider.charge(cart.totalCents, paymentToken);
    return createOrder(customerId, cart, payment.id);
  } catch {
    return null;
  }
}
