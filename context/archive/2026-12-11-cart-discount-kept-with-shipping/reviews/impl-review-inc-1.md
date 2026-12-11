<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Cart total keeps the discount once shipping is selected

**Plan**: context/changes/cart-discount-kept-with-shipping/plan.md   **Scope**: increment 1 (phase 1)   **Date**: 2026-12-11
**Round**: 1   **Verdict**: APPROVED   **Findings**: 1

Mode: bug. Diff reviewed inline (2 code files, ~30 lines; no evidence subagents).

## Verdicts
| Dimension | Verdict |
|---|---|
| Plan Adherence | PASS |
| Scope Discipline | PASS |
| Safety & Quality | PASS |
| Architecture | PASS (no `context/architecture/model.c4`; gate not applicable) |
| Pattern Consistency | PASS |
| Success Criteria | PASS |

## Bug-mode regression gate
- Diff adds three regression tests in `test/cart.test.ts:21-39`; `reviews/regression-red.md` exists.
- Re-ran `test/cart.test.ts` against `main` code in a throwaway detached worktree: 2 failed, 4 passed. Failures are assertion failures on the reported symptom (`selectShipping` returned total 6800 instead of 6310, discount dropped), not import or compile errors. The order-guard test (code applied after shipping) passes on unfixed code, as the plan expected.
- Test data check: `p-100` is "Linen Shirt", 4900 cents (`src/catalog.ts:10`), the product from the issue.

## Success criteria
- 1.1 regression test red before / green after: PASS (above)
- 1.2 `npm test`: PASS, 8 passed (8)
- 1.3 `npm run typecheck`: PASS, exit 0
- 1.4 Manual (running shop shows subtotal - 10% + shipping): pending, no `public/` change was needed; the server route returns `selectShipping`'s cart unchanged (`src/server.ts:35`) and checkout charges `cart.totalCents` (`src/checkout.ts:26`), so the unit-level fix reaches the charge. Left to the preview check.

## Findings
### F1 — Lines added after a code is applied do not re-derive the discount
- **Severity**: OBSERVATION
- **Impact**: LOW
- **Dimension**: Scope Discipline
- **Location**: src/cart.ts:30-37
- **Detail**: `addLine` recalculates the total but keeps the old `discountCents`, so adding lines after applying WELCOME10 leaves the discount at 10% of the earlier subtotal. This is a separate behaviour, explicitly listed under "What we're NOT doing" and recorded as a risk in the plan brief.
- **Fix**: Out of scope for this change; raise its own issue if wanted.
- **Decision**: ACCEPT — deliberate exclusion in plan ("What we're NOT doing", first bullet).

## Notes
- Files touched match the plan: `src/cart.ts`, `test/cart.test.ts` plus `context/` records. No out-of-plan code files.
- Scaffold files under `context/` (README, tech-stack) come from the base `rs-init` commit and are not part of this increment's code.
