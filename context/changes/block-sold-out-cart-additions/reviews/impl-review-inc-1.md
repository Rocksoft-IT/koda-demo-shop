<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Block sold-out and over-stock quantities from being added to the cart

**Plan**: context/changes/block-sold-out-cart-additions/plan.md   **Scope**: increment 1 (phase 1)   **Date**: 2026-12-11
**Round**: 1   **Verdict**: APPROVED   **Findings**: 2

Fast-path plan (`**Path**: fast`). Gate 2 re-checked on the diff: 3 files outside `context/` (`src/cart.ts`, `src/server.ts`, `test/cart.test.ts`), one phase, no migration, schema, public-contract, dependency or security-boundary change, no new module. Gate 2 holds. Diff is within the plan's file list (no out-of-plan files). Reviewed inline (code diff ~85 lines, 3 files; no evidence subagents).

## Verdicts
| Dimension | Verdict |
|---|---|
| Plan Adherence | PASS |
| Scope Discipline | PASS |
| Safety & Quality | PASS |
| Architecture | PASS (no `context/architecture/model.c4`; gate not applicable) |
| Pattern Consistency | PASS |
| Success Criteria | PASS |

## Success criteria
- 1.1 `npm test`: PASS (13 tests, 2 files; includes 8 new cases covering every acceptance criterion of the issue plus the route).
- 1.2 `npm run typecheck`: PASS.
- 1.3 `git diff --quiet 5f33fca -- src/checkout.ts`: PASS (checkout untouched).
- 1.4 Manual (Mug shows "none are left"): pending. Diff evidence: `src/cart.ts:38` message "... is sold out: none are left", `src/server.ts:24-30` returns it as 400 `{error}`; covered by the route test. Note: `public/index.html` has no add-to-cart control, so the check is made against the API.

Acceptance criteria mapping: 2 of 3 in stock -> added (test "adds a quantity within stock"); 0 stock -> rejected, "none are left", cart unchanged; 5 requested of 3 -> "Only N of X left in stock"; holds 2 + 2 more -> "Only 1 more ... can be added", cart unchanged; holds 2 + 1 -> line updated; checkout unchanged (1.3).

## Findings
### F1 — Extra input validation beyond the issue
- **Severity**: OBSERVATION
- **Impact**: LOW
- **Dimension**: Scope Discipline
- **Location**: src/cart.ts:33-34
- **Detail**: Unknown product and non-integer / non-positive quantity are now rejected with 400. Not in the issue's list, but recorded as a deliberate decision in the plan's Key decisions (without it a negative or NaN quantity bypasses the stock rule). The only caller is the route; the front end does not call it.
- **Fix**: none
- **Decision**: ACCEPT — recorded Key decision row 4; closes a stock-rule bypass.

### F2 — Manual criterion cannot be checked through the shop UI
- **Severity**: OBSERVATION
- **Impact**: LOW
- **Dimension**: Success Criteria
- **Location**: public/index.html
- **Detail**: The shop page only lists/searches products; there is no add-to-cart control, so criterion 1.4 is verified by calling the API. Behaviour is covered by the route test.
- **Fix**: none
- **Decision**: ACCEPT — out of scope (display changes excluded by the issue); stays under `manual-pending`.
