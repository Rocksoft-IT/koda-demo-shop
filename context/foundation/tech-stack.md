---
project: koda-demo-shop
context_type: brownfield
created: 2026-12-11
updated: 2026-12-11
source: detected-from-cwd
---
# koda-demo-shop — Tech Stack

## Languages & Runtimes
- TypeScript 5.7 on Node (ESM, `"type": "module"`), run with tsx

## Backend
- Express 4 (deviation from palette: not a palette backend; recorded as found)

## Testing
- Unit (JS/TS): Vitest 2 with supertest for HTTP tests

## Issue Tracker
- GitHub Issues (remote: github.com)

## Commands

- Install: `npm ci`
- Test: `npm test`
- Lint / typecheck: `npm run typecheck`

## Tooling
- Package manager (JS): npm (deviation from palette: pnpm), lockfile `package-lock.json`

## Open Stack Questions
1. **Database** — none detected (data appears to be in-process); not evident, so not guessed.
2. **Deploy target and CI/CD** — no CI config or IaC in the repo; not evident, so not guessed.
