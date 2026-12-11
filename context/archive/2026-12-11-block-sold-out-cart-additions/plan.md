# Block sold-out and over-stock cart additions — Implementation Plan

## Overview
**Path**: fast
`addLine` in `src/cart.ts` rejects a request when the product is sold out or when the cart total for that product would exceed stock; the `POST /api/carts/:id/lines` route turns the rejection into a 400 JSON error that says how many units are left. Nothing is added on rejection.
Out of scope: checkout (`src/checkout.ts`), clamping the quantity, the "Sold out" display, concurrency.

## Key decisions
| Decision | Choice | Why | Source |
|---|---|---|---|
| Fast path gate 2 | Passes: 3 files, 1 phase, no migration, dependency or security change | `src/cart.ts:30` (no validation), `src/server.ts:24` (route), `test/cart.test.ts` | Auto |
| Research and framing | Skipped | Code is tiny and the issue states every rule | Auto |
| Error shape | `addLine` throws `Error`; route catches and answers 400 `{ error: message }` | Mirrors the discount route, `src/server.ts:25-31` | Auto |
| Unknown product, non-integer or non-positive quantity | Rejected with a plain message | Without it a negative or NaN quantity, or a missing product, bypasses the stock rule | Auto |
| Rejection leaves the cart untouched | Validate before mutating | Issue: "nothing added to the cart" | Auto |

## Increments
| # | Name | Phases | Depends on | User-visible | Status | PR |
|---|---|---|---|---|---|---|
| 1 | Block sold-out and over-stock additions | 1 | — | yes | in-progress | — |

## Phase 1: Block sold-out and over-stock additions
### Overview
Stock is checked in `addLine` against the units already in the cart; the route reports the rejection.

### Required changes
#### 1. Stock validation
- **File**: `src/cart.ts`, `src/server.ts`, `test/cart.test.ts`
- **Goal**: reject adds when stock is 0 or cart total would exceed stock, with a message naming the units left or still addable
- **Contract**: `addLine(cart, productId, quantity)` keeps its signature and return value on success and throws `Error` on rejection without changing the cart; route answers 400 `{ "error": "<message>" }`; checkout untouched

### Success criteria
#### Automated
- `npm test` exits 0, including new cases for each acceptance criterion
- `npm run typecheck` exits 0
- `git diff --quiet 5f33fca -- src/checkout.ts` exits 0
#### Manual
- Adding the Café Crème Mug to a cart through the shop shows a message that none are left

## Progress

### Phase 1: Block sold-out and over-stock additions
#### Automated
- [x] 1.1 `npm test` exits 0, including new cases for each acceptance criterion — c9da512
- [x] 1.2 `npm run typecheck` exits 0 — c9da512
- [x] 1.3 `git diff --quiet 5f33fca -- src/checkout.ts` exits 0 — c9da512
#### Manual
- [ ] 1.4 Adding the Café Crème Mug to a cart through the shop shows a message that none are left
