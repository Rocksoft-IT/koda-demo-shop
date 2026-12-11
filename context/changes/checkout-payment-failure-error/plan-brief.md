# Checkout payment failure error — Plan Brief
Full plan: `context/changes/checkout-payment-failure-error/plan.md` · issue text: `change.md` (issue #4)

## What & why
A failed payment currently answers `200 {ok:true}` (`src/server.ts:36`), so the customer is told the order went through when nothing was charged or created. It must return an error, leave the cart alone, and the checkout page must show one error with a try-again button.

## Starting point
`checkout()` swallows every error into `null` (`src/checkout.ts:30`); the route maps `null` to 200. The provider fetch has no timeout (`src/checkout.ts:10`). The storefront (`public/index.html`) has no checkout page at all.

## Complexity
MEDIUM — small code, but payments-adjacent, a response-contract change, and a UI page that does not exist yet. One increment, two phases, 6 files.

## Key decisions made
| Decision | Choice | Why | Source |
|---|---|---|---|
| Areas | Single area A1, one increment | Orchestrator split settled with Jev; full path (payments-adjacent) | Orchestrator |
| Research / framing | Both skipped | Jev call unavailable (dry mode); issue states an observation, cause is plain in 40 lines of code (`server.ts:36`, `checkout.ts:30`), scope is spec-complete | Auto |
| Error response | `402 {error:"payment_failed", message}` for every failure cause | One error for all failures per the issue; 402 is the conservative single code, no per-cause branching | Auto |
| Keep `checkout(): Order \| null` | Unchanged signature; `try/catch` narrowed to `provider.charge` | No contract change for callers; unrelated `createOrder` bugs not mislabelled as payment failures | Auto |
| Provider timeout | `AbortSignal.timeout`, default 10 s, `PAYMENTS_TIMEOUT_MS` override | Without it a silent provider hangs the request and never reaches the error path (`checkout.ts:10`) | Auto |
| Cart on failure | No code change, covered by tests | Cart is deleted only on success (`server.ts:37`) | Auto |
| Storefront | Add minimal `public/checkout.html` + DOM-free `checkout-client.js` | No checkout page exists; the issue outcome cannot be met backend-only; logic unit-testable without a DOM tool | Auto |
| Error wording | "The payment did not go through and no order was placed." | Meaning fixed by the issue; exact copy flagged for review in its open questions | Issue |
| Double charge after timeout | Accepted, no warning, no reconciliation | Issue author's explicit choice | Issue |
| Empty-cart throw (`checkout.ts:26`) | Left as is | Not a payment failure; out of scope | Auto |

## Scope
In: error response for timeout/down/declined, one error + try-again on a new checkout page, cart untouched, immediate retry. Out: per-cause messages, support link, timeout warning, retry blocking, reconciliation, changes to the successful flow.

## Architecture / Approach
Server maps a failed charge to a uniform 402; page logic is a pure `submitCheckout(fetch, cartId, body)` that is `success` only for `201`. Details in `plan.md`.

## Increments at a glance
| # | Delivers | Depends on | User-visible | Key risk |
|---|---|---|---|---|
| 1 | 402 on failed payment + checkout page with error and Try again | — | yes (payments) | New page has no DOM test; covered by grep + one Manual check |

## Phases at a glance
| Phase | Increment | Delivers | Key risk |
|---|---|---|---|
| 1 | 1 | Server error response, timeout, HTTP tests | `fetch` stubbing in supertest tests |
| 2 | 1 | Checkout page, `submitCheckout`, unit tests, README line | Untyped JS import under `tsc` (`.d.ts` fallback planned) |

Prerequisite: worktree `node_modules` lacks `vitest`; run `npm ci` before the first test (rs-core §10).

## Open risks & assumptions
- decision-to-verify: the checkout page is new because the repo has none; if the real storefront lives elsewhere, only Phase 1 applies.
- Double charges after a timeout are possible and accepted (issue).
- Error copy may need a review (issue).

## Success criteria (summary)
`npm test` and `npm run typecheck` pass; failed payment gives 402, no order, cart unchanged, immediate retry works; success still gives 201; page shows success only on 201.
