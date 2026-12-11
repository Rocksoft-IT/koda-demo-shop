**Mode**: bug

# Cart total keeps the discount once shipping is selected — Implementation Plan

## Overview
Selecting a shipping method recomputes the cart total without the applied discount, so a customer with WELCOME10 is charged full price while the cart still lists the code. The change makes every total recomputation use one formula, `subtotal - discount + shipping`, and adds regression tests.

## Current State Analysis
- `selectShipping` sets `totalCents = subtotalCents(cart) + shippingCents(cart)` and omits `cart.discountCents` (`src/cart.ts:48-52`). This is the defect: `applyDiscount` (`src/cart.ts:41-46`) and `addLine` (`src/cart.ts:34-36`) both subtract it.
- The same formula is written out three times (`src/cart.ts:36`, `:45`, `:50`), which is how one copy drifted.
- The server route `POST /api/carts/:id/shipping` returns the cart from `selectShipping` unchanged (`src/server.ts:35`), and `checkout` charges `cart.totalCents` (`src/checkout.ts:26`), so the wrong total is what gets charged.
- Existing tests cover discount and shipping only separately (`test/cart.test.ts:11-19`); none combine them, so the bug is undetected.

## Desired End State
For the issue's steps (Linen Shirt, WELCOME10, standard shipping), `totalCents` equals subtotal minus 10% plus shipping, in either order of applying the discount and choosing shipping, and `discountCents` stays unchanged by `selectShipping`.

### Key discoveries
- Root cause is verified in code (`src/cart.ts:50`), no research or framing needed.
- Fix is order-independent once the three call sites share one recompute helper.

## What we're NOT doing
- No change to `addLine` not re-deriving `discountCents` when lines are added after a code is applied (`src/cart.ts:34-36`); separate behaviour, not in the issue (noted as a risk in the brief).
- No change to discount rates, shipping prices, checkout, server routes or the public/ frontend.
- No refund or data correction for already-affected customers or existing carts.

## Implementation Approach
Add a private `recalculate(cart)` helper in `src/cart.ts` that sets `totalCents = subtotalCents - discountCents + shippingCents`, and call it from `addLine`, `applyDiscount` and `selectShipping`. Alternative considered: add `- cart.discountCents` to the one broken line. It fixes the symptom but leaves three copies to drift again; the helper costs a few lines. Float/rounding behaviour is untouched (`discountCents` is still computed in `applyDiscount`).

## Increments
| # | Name | Phases | Depends on | User-visible | Status | PR |
|---|---|---|---|---|---|---|
| 1 | Cart total keeps discount with shipping | 1 | — | yes | in-progress | — |

## Phase 1: Regression tests and total recalculation fix

### Overview
Add failing tests for the reported scenario, then fix the total computation.

### Required changes
#### 1. Regression tests
- **File**: `test/cart.test.ts`
- **Goal**: Prove the reported bug and guard both orders of operations; tests must fail on the unfixed code.
- **Contract**: (a) with a Linen Shirt (use an existing catalogue product id from `src/catalog.ts`), apply `WELCOME10` then `selectShipping(..., "standard")`: `discountCents` is 10% of the subtotal and `totalCents = subtotal - discountCents + 900`; (b) the same result when shipping is chosen first and the code applied afterwards; (c) `selectShipping` leaves `discountCode` and `discountCents` unchanged.

#### 2. Single total formula
- **File**: `src/cart.ts`
- **Goal**: Make `selectShipping` include the discount by routing all three total updates through one helper.
- **Contract**: private `recalculate(cart: Cart): void` sets `cart.totalCents = subtotalCents(cart) - cart.discountCents + shippingCents(cart)`; `addLine`, `applyDiscount`, `selectShipping` keep their signatures and return the cart.

### Success criteria
#### Automated
- Regression test in `test/cart.test.ts` fails on the unfixed code and passes after the fix
- `npm test` passes
- `npm run typecheck` passes
#### Manual
- Via the running shop, adding a Linen Shirt, applying WELCOME10 and choosing standard shipping shows subtotal - 10% + shipping

## Testing Strategy
Vitest unit tests on `src/cart.ts` (the repo's runner, `context/foundation/tech-stack.md`). The HTTP route is a thin pass-through, so no supertest case is needed.

## References
- `change.md` (issue text), `src/cart.ts:34-52`, `src/checkout.ts:26`, `test/cart.test.ts`

## Progress

### Phase 1: Regression tests and total recalculation fix
#### Automated
- [x] 1.1 Regression test in `test/cart.test.ts` fails on the unfixed code and passes after the fix — 23d8623
- [x] 1.2 `npm test` passes — 23d8623
- [x] 1.3 `npm run typecheck` passes — 23d8623
#### Manual
- [ ] 1.4 Via the running shop, adding a Linen Shirt, applying WELCOME10 and choosing standard shipping shows subtotal - 10% + shipping
