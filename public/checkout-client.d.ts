export interface CheckoutInput {
  customerId: string;
  paymentToken: string;
}
export type CheckoutResult = { status: "success"; order: unknown } | { status: "error" };
export function submitCheckout(
  fetchFn: (url: string, init?: RequestInit) => Promise<Response>,
  cartId: string,
  input: CheckoutInput,
): Promise<CheckoutResult>;
