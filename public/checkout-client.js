// Submits checkout and classifies the result. DOM-free so it can be tested with an injected fetch.
export async function submitCheckout(fetchFn, cartId, { customerId, paymentToken }) {
  try {
    const res = await fetchFn(`/api/carts/${encodeURIComponent(cartId)}/checkout`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ customerId, paymentToken }),
    });
    if (res.status !== 201) return { status: "error" };
    const order = await res.json();
    return { status: "success", order };
  } catch {
    return { status: "error" };
  }
}
