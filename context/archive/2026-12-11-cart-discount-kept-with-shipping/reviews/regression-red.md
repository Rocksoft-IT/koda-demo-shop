# Regression test: red then green

Tests: `test/cart.test.ts`
- "keeps the discount when shipping is chosen after the code is applied"
- "keeps the discount when the code is applied after shipping is chosen" (order guard; passes on unfixed code, as expected)
- "selectShipping leaves the discount code and amount unchanged"

Command: `npx vitest run test/cart.test.ts`

## Red (unfixed `src/cart.ts`)
```
× cart > keeps the discount when shipping is chosen after the code is applied
× cart > selectShipping leaves the discount code and amount unchanged
Tests  2 failed | 4 passed (6)
```
(`selectShipping(..., "express")` gave 6800 instead of 6310: discount dropped.)

## Green (with `recalculate` helper)
```
Tests  6 passed (6)
```
Full suite: `npm test` 8 passed (8); `npm run typecheck` exit 0.
