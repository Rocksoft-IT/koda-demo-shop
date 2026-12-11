# Cart total keeps the discount once shipping is selected — Plan Brief
Full plan: `context/changes/cart-discount-kept-with-shipping/plan.md` · issue text: `change.md`

## Complexity
TRIVIAL — one-line formula defect in `src/cart.ts:50`, one increment, one phase, no contract change. Skipped: rs-research (57-line module read in full, cause confirmed; Jev unavailable, decided Auto), rs-frame (the issue reports an observation only and the cause was verified directly in code; Jev unavailable, decided Auto; bug mode was not set).

## Key decisions made
| Decision | Choice | Why | Source |
|---|---|---|---|
| Mode | bug fix with a regression test that fails before the fix | issue is a defect report with steps; the test pins it | Auto |
| Areas | A1 cart-totals, single increment | one area, builds on none | Orchestrator |
| Fix shape | shared `recalculate` helper used by `addLine`, `applyDiscount`, `selectShipping` | the formula is triplicated (`src/cart.ts:36,45,50`) and one copy drifted | Auto |
| `addLine` not re-deriving `discountCents` | left as is, out of scope | not in the issue; changes discount semantics | Auto |
| User-visible | yes | the cart total customers see and are charged changes | Auto |

## Open risks & assumptions
- Adding lines after a code is applied keeps the old `discountCents` (`src/cart.ts:34-36`); a possible follow-up, not touched here.
- Existing in-memory carts that already lost their discount are not corrected.
