<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Checkout payment failure error

**Plan**: context/changes/checkout-payment-failure-error/plan.md   **Scope**: increment 1 (phases 1-2)   **Date**: 2026-12-11
**Round**: 1   **Verdict**: APPROVED   **Findings**: 2

## Verdicts
| Dimension | Verdict |
|---|---|
| Plan Adherence | PASS |
| Scope Discipline | PASS |
| Safety & Quality | PASS |
| Architecture | PASS (no `context/architecture/model.c4`; gate not applicable) |
| Pattern Consistency | PASS |
| Success Criteria | PASS |

## Evidence
- Diff `main...HEAD` code files: src/checkout.ts, src/server.ts, public/checkout-client.js/.d.ts, public/checkout.html, test/checkout.test.ts, test/checkout-client.test.ts, README.md. All planned; no extra code files (under the 8-file / 400-line threshold, reviewed inline, no subagents).
- `npm test`: PASS, 4 files / 19 tests (incl. 7 in checkout.test.ts, 7 in checkout-client.test.ts).
- `npm run typecheck`: PASS.
- `grep id="try-again"` and `id="checkout-error"` in public/checkout.html: PASS.
- Plan match: 402 + `payment_failed` body at src/server.ts:36-40; try/catch narrowed to `provider.charge` (src/checkout.ts:28-33); `AbortSignal.timeout` default 10 s with `PAYMENTS_TIMEOUT_MS` override (src/checkout.ts:14); cart deleted only on success (src/server.ts:41); `submitCheckout` returns success only for 201 and a parseable body (public/checkout-client.js:9-11); page shows the single message and a Try again button that re-enables the form immediately (public/checkout.html:36-50).
- Manual 1.6 and 2.5: not run (need a live server with the provider down); diff evidence present (402 route, error element, try-again handler). Left pending.

## Findings
### F1 — Order creation errors now surface as an unhandled async rejection
- **Severity**: OBSERVATION
- **Impact**: LOW
- **Dimension**: Safety & Quality
- **Location**: src/checkout.ts:34, src/server.ts:35
- **Detail**: By design (plan: "order creation errors are not swallowed") `createOrder` is now outside the try/catch. In an async Express 4 handler a throw there leaves the request unanswered, the same as the existing empty-cart case the plan lists as out of scope. `createOrder` is a pure in-memory call today, so the risk is theoretical.
- **Fix**: none now; a later change can add an async error wrapper for the route.
- **Decision**: ACCEPT — recorded trade-off in plan "Current State" (empty-cart handling left as is).

### F2 — Timeout is verified by signal presence only
- **Severity**: OBSERVATION
- **Impact**: LOW
- **Dimension**: Success Criteria
- **Location**: test/checkout.test.ts:68-75
- **Detail**: The timeout case stubs a rejected `fetch` and separately asserts an `AbortSignal` is passed; no test lets a real 10 s (or `PAYMENTS_TIMEOUT_MS`) timer fire. Acceptable given `AbortSignal.timeout` is platform behaviour.
- **Fix**: optional: a test with `PAYMENTS_TIMEOUT_MS=50` against a never-resolving stub.
- **Decision**: ACCEPT — proportionate for the risk.

## Round 1
First review. Increment 1 is the only and last increment; verdict APPROVED, `change.md` set to `impl_reviewed`.
