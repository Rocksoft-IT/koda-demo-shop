import express from "express";
import { products, findProduct } from "./catalog.js";
import { searchProducts } from "./search.js";
import { newCart, addLine, applyDiscount, selectShipping, type Cart } from "./cart.js";
import { checkout } from "./checkout.js";
import { listOrders } from "./orders.js";
import { requestPasswordReset } from "./auth.js";

export const app = express();
app.use(express.json());
app.use(express.static("public"));

const carts = new Map<string, Cart>();
const cartFor = (id: string) => carts.get(id) ?? carts.set(id, newCart()).get(id)!;

app.get("/api/products", (_req, res) => res.json(products));
app.get("/api/products/:id", (req, res) => {
  const product = findProduct(req.params.id);
  if (!product) return res.status(404).json({ error: "Not found" });
  res.json(product);
});
app.get("/api/search", (req, res) => res.json(searchProducts(String(req.query.q ?? ""))));

app.post("/api/carts/:id/lines", (req, res) => res.json(addLine(cartFor(req.params.id), req.body.productId, req.body.quantity ?? 1)));
app.post("/api/carts/:id/discount", (req, res) => {
  try {
    res.json(applyDiscount(cartFor(req.params.id), req.body.code));
  } catch (e) {
    res.status(400).json({ error: (e as Error).message });
  }
});
app.post("/api/carts/:id/shipping", (req, res) => res.json(selectShipping(cartFor(req.params.id), req.body.method)));

app.post("/api/carts/:id/checkout", async (req, res) => {
  const order = await checkout(cartFor(req.params.id), req.body.customerId, req.body.paymentToken);
  if (!order) {
    return res
      .status(402)
      .json({ error: "payment_failed", message: "The payment did not go through and no order was placed." });
  }
  carts.delete(req.params.id);
  res.status(201).json(order);
});

app.get("/api/orders", (req, res) => res.json(listOrders(req.query.customerId as string | undefined)));

app.post("/api/auth/password-reset", async (req, res) => {
  await requestPasswordReset(req.body.email, { send: async (to, subject) => console.log(`mail to ${to}: ${subject}`) });
  res.status(202).end();
});

if (process.argv[1]?.endsWith("server.ts")) {
  app.listen(3000, () => console.log("Shop on http://localhost:3000"));
}
