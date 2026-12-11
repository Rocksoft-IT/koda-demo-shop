import { findProduct } from "./catalog.js";

export interface CartLine {
  productId: string;
  quantity: number;
}

export type ShippingMethod = "standard" | "express";

export interface Cart {
  lines: CartLine[];
  shipping?: ShippingMethod;
  discountCode?: string;
  discountCents: number;
  totalCents: number;
}

const SHIPPING_CENTS: Record<ShippingMethod, number> = { standard: 900, express: 1900 };
const DISCOUNTS: Record<string, number> = { WELCOME10: 0.1, WINTER20: 0.2 };

export function newCart(): Cart {
  return { lines: [], discountCents: 0, totalCents: 0 };
}

export function subtotalCents(cart: Cart): number {
  return cart.lines.reduce((sum, line) => {
    const product = findProduct(line.productId);
    return sum + (product ? product.priceCents * line.quantity : 0);
  }, 0);
}

export function addLine(cart: Cart, productId: string, quantity: number): Cart {
  const existing = cart.lines.find((l) => l.productId === productId);
  if (existing) existing.quantity += quantity;
  else cart.lines.push({ productId, quantity });
  cart.totalCents = subtotalCents(cart) - cart.discountCents + shippingCents(cart);
  return cart;
}

export function applyDiscount(cart: Cart, code: string): Cart {
  const rate = DISCOUNTS[code.toUpperCase()];
  if (rate === undefined) throw new Error("Unknown discount code");
  cart.discountCode = code.toUpperCase();
  cart.discountCents = Math.round(subtotalCents(cart) * rate);
  cart.totalCents = subtotalCents(cart) - cart.discountCents + shippingCents(cart);
  return cart;
}

export function selectShipping(cart: Cart, method: ShippingMethod): Cart {
  cart.shipping = method;
  cart.totalCents = subtotalCents(cart) + shippingCents(cart);
  return cart;
}

function shippingCents(cart: Cart): number {
  return cart.shipping ? SHIPPING_CENTS[cart.shipping] : 0;
}
