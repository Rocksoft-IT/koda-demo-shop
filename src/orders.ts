import type { Cart } from "./cart.js";

export interface Order {
  id: string;
  customerId: string;
  createdAt: string;
  totalCents: number;
  paymentId: string;
  lines: { productId: string; quantity: number }[];
}

const orders: Order[] = [];

export function createOrder(customerId: string, cart: Cart, paymentId: string): Order {
  const order: Order = {
    id: `o-${1000 + orders.length}`,
    customerId,
    createdAt: new Date().toISOString(),
    totalCents: cart.totalCents,
    paymentId,
    lines: cart.lines.map((l) => ({ ...l })),
  };
  orders.push(order);
  return order;
}

export function listOrders(customerId?: string): Order[] {
  return customerId ? orders.filter((o) => o.customerId === customerId) : [...orders];
}
