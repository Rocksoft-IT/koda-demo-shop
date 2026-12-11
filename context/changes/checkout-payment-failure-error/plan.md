# Checkout payment failure error — Implementation Plan

## Overview
A failed payment (timeout, provider down, declined card) must stop answering `200 {ok:true}`. Checkout returns an error response, creates no order and leaves the cart untouched; the storefront checkout page shows one error ("the payment did not go through and no order was placed") with a try-again button and never the success page. The successful flow is unchanged.

## Current State Analysis
- `src/server.ts:34-39`: `checkout()` returning `null` is answered with `200 {ok:true}` (line 36); the cart is deleted only on success (line 37), so the cart is already untouched on failure.
- `src/checkout.ts:27-32`: one `try/catch` wraps both `provider.charge` and `createOrder` and turns every error into `null`; failure causes are indistinguishable (declined = non-2xx throw at `checkout.ts:15`, provider down = `fetch` rejection).
- `src/checkout.ts:10`: `fetch` has no timeout, so a provider that never answers hangs the request and the "timeout" case never reaches the error path.
- `src/checkout.ts:26`: an empty cart throws "Cart is empty" out of an async Express 4 handler (unhandled rejection). Not a payment failure; left as is.
- `public/index.html`: only product list and search. The storefront has no checkout page, cart view, success page or error state at all (assumption in the issue that one exists is not true).
- `test/`: only `cart.test.ts`, `search.test.ts`; no HTTP test of `app` yet, but `supertest` is a devDependency and `app` is exported (`src/server.ts:9`). `node_modules` in the worktree lacks `vitest` (run `npm ci` first, rs-core §10).

## Desired End State
- `POST /api/carts/:id/checkout` with any failed payment responds `402` with JSON `{error:"payment_failed", message:"The payment did not go through and no order was placed."}`; no order exists in `/api/orders`; the cart keeps the same lines.
- Successful payment still responds `201` with the order and deletes the cart.
- A checkout page `public/checkout.html` lets the customer submit checkout; on `201` it shows the success view, on any other result (error status or network failure) it shows the single error message and a "Try again" button that returns to the form immediately, with no extra warning and no lock.

### Key discoveries
- Declined and down cases already throw in `httpPaymentProvider` (`src/checkout.ts:15`); only the swallow-and-200 path (`server.ts:36`) is wrong.
- `fetch` timeout is missing (`src/checkout.ts:10`).
- `checkout()` takes an injectable `PaymentProvider` (`src/checkout.ts:24`), so tests can fake timeouts/declines without a network; the server route does not pass one, so the route test stubs `fetch` (`vi.stubGlobal`) or `PAYMENTS_URL`.

## What we're NOT doing
- Separate messages for declined cards or "service unavailable"; a support link or attempt reference.
- A warning on timeouts, blocking retries, idempotency keys, or reconciling a charge that succeeded but timed out (double charge accepted by the issue author).
- Any change to the successful flow, the empty-cart error, catalogue, search or cart endpoints.
- A full storefront redesign: the checkout page is minimal (cart id, customer id, payment token, pay button).

## Implementation Approach
Keep `checkout()` returning `Order | null` (null = payment failed) so its contract and callers stay stable, and narrow its `try/catch` to the `provider.charge` call so an unrelated `createOrder` bug is not reported as a payment failure. Add a request timeout to `httpPaymentProvider` (`AbortSignal.timeout`, default 10 s, `PAYMENTS_TIMEOUT_MS` override) so a silent provider becomes a failure. The route maps `null` to a uniform `402` JSON error (one message for every cause, per the issue). Alternatives rejected: throwing a typed error from `checkout()` (changes the function contract for no gain, one cause only); distinct 502/504/402 codes (the issue wants one error and one client branch). For the storefront, the repo has no checkout page, so a small static page is added (the issue's outcome cannot be delivered backend-only); its logic lives in a tiny importable module with an injected `fetch`, so it is unit-testable with Vitest without a DOM.

## Increments
| # | Name | Phases | Depends on | User-visible | Status | PR |
|---|---|---|---|---|---|---|
| 1 | Checkout payment failure returns an error and the page shows it | 1-2 | — | yes | in-progress | — |

## Phase 1: Failed payments return an error
### Overview
Server side: failures answer with an error, no order, cart unchanged.

### Required changes
#### 1. Payment client and checkout
- **File**: `src/checkout.ts`
- **Goal**: A silent provider becomes a failure; only a failed charge yields `null`, order creation errors are not swallowed.
- **Contract**: `httpPaymentProvider.charge` aborts after `PAYMENTS_TIMEOUT_MS` (default 10000) and rejects; `checkout(...)` signature unchanged; returns `null` iff `provider.charge` rejected.

#### 2. Checkout route
- **File**: `src/server.ts`
- **Goal**: Stop answering `200 {ok:true}` on failure.
- **Contract**: `null` → `402 {error:"payment_failed", message:"The payment did not go through and no order was placed."}`; cart not deleted; success branch (`201` + order, cart deleted) untouched.

#### 3. Tests
- **File**: `test/checkout.test.ts`
- **Goal**: Regression coverage over HTTP (`supertest` against `app`, `fetch` stubbed) and for `checkout()` with a fake provider.
- **Contract**: cases for provider timeout, provider down (rejected fetch), declined (non-2xx), each asserting status `402` with the error body, `/api/orders` empty, and cart lines/quantities identical before and after (read back with `POST /api/carts/:id/lines` and `quantity: 0`, which returns the cart unchanged); a retry immediately after a failure succeeds; a successful payment still gives `201` and an order.

### Success criteria
#### Automated
- `npm test` passes, including `test/checkout.test.ts`
- Failed payment (timeout, provider down, declined) returns 402 with the payment_failed error and creates no order
- Cart lines are unchanged after a failed payment and an immediate retry succeeds
- Successful payment still returns 201 with the order
- `npm run typecheck` passes
#### Manual
- With the payment provider stopped, `curl -i -X POST localhost:3000/api/carts/c1/checkout` returns 402 and the error body, not 200

## Phase 2: Storefront checkout page shows the error
### Overview
Add the page that submits checkout, shows success only on `201`, and otherwise shows one error with a try-again button.

### Required changes
#### 1. Checkout client logic
- **File**: `public/checkout-client.js`
- **Goal**: One function that submits checkout and classifies the result, independent of the DOM.
- **Contract**: `submitCheckout(fetchFn, cartId, {customerId, paymentToken})` resolves `{status:"success", order}` only when the response is `201`; any other status, any non-JSON body, or a rejected `fetch` resolves `{status:"error"}`. Never treats `200 {ok:true}` as success.

#### 2. Checkout page
- **File**: `public/checkout.html`
- **Goal**: Form (cart id, customer id, payment token, pay button) wired to `submitCheckout`; success view only on `success`; on `error` show the single message "The payment did not go through and no order was placed." and a "Try again" button that hides the error and re-enables the form at once (no confirmation, no delay).
- **Contract**: served statically at `/checkout.html`; error element has id `checkout-error`, button id `try-again`, success element id `checkout-success`.

#### 3. Tests and docs
- **File**: `test/checkout-client.test.ts`
- **Goal**: Unit tests of `submitCheckout` with an injected `fetch`: 201 → success; 402, 500, 200 `{ok:true}`, rejected fetch → error.
- **Contract**: imports `../public/checkout-client.js` (add a sibling `public/checkout-client.d.ts` if `tsc` rejects the untyped import).
- **File**: `README.md`
- **Goal**: Add `public/checkout.html` to the Layout list.

### Success criteria
#### Automated
- `npm test` passes, including `test/checkout-client.test.ts`
- `submitCheckout` reports error for 402, 500, 200 `{ok:true}` and a network failure, and success only for 201
- `grep -q 'id="try-again"' public/checkout.html` and `grep -q 'id="checkout-error"' public/checkout.html`
- `npm run typecheck` passes
#### Manual
- On `http://localhost:3000/checkout.html` with the payment provider unreachable, submitting shows the single error and a Try again button, never the success view; pressing it returns to the form and submitting again works at once

## Testing Strategy
Vitest + supertest per `tech-stack.md`. Server behaviour is tested over HTTP with `fetch` stubbed (`vi.stubGlobal`) to simulate down/timeout/declined/success; the page logic is tested through the DOM-free `submitCheckout`. The HTML wiring is covered by a grep check and one Manual criterion (no DOM test tooling in the repo).

## Performance Notes
The new 10 s default provider timeout bounds how long a customer waits before seeing the error.

## References
- Issue: `change.md` (Rocksoft-IT/koda-demo-shop#4)
- `src/checkout.ts:10-32`, `src/server.ts:34-39`, `public/index.html`

## Progress

### Phase 1: Failed payments return an error
#### Automated
- [x] 1.1 `npm test` passes, including `test/checkout.test.ts` — b5ca0d3
- [x] 1.2 Failed payment (timeout, provider down, declined) returns 402 with the payment_failed error and creates no order — b5ca0d3
- [x] 1.3 Cart lines are unchanged after a failed payment and an immediate retry succeeds — b5ca0d3
- [x] 1.4 Successful payment still returns 201 with the order — b5ca0d3
- [x] 1.5 `npm run typecheck` passes — b5ca0d3
#### Manual
- [ ] 1.6 With the payment provider stopped, `curl -i -X POST localhost:3000/api/carts/c1/checkout` returns 402 and the error body, not 200

### Phase 2: Storefront checkout page shows the error
#### Automated
- [x] 2.1 `npm test` passes, including `test/checkout-client.test.ts` — f35ff19
- [x] 2.2 `submitCheckout` reports error for 402, 500, 200 `{ok:true}` and a network failure, and success only for 201 — f35ff19
- [x] 2.3 `grep -q 'id="try-again"' public/checkout.html` and `grep -q 'id="checkout-error"' public/checkout.html` — f35ff19
- [x] 2.4 `npm run typecheck` passes — f35ff19
#### Manual
- [ ] 2.5 On `http://localhost:3000/checkout.html` with the payment provider unreachable, submitting shows the single error and a Try again button, never the success view; pressing it returns to the form and submitting again works at once
