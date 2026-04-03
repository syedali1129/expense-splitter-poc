# Expense Splitter POC

A tiny one-page web app for splitting shared expenses between a small group. This repository is intentionally small and local-only so it can demonstrate a full workflow: product questioning, PRD creation, issue slicing, TDD, and architecture cleanup.

## Scope

- Editable list of people
- Multiple expenses
- Equal splits only
- Net balances and settlement summary
- No auth, no backend, no persistence

## Workflow Artifacts

- PRD: `docs/prd.md`
- Slice breakdown: `docs/issues/`

## Run

```bash
npm test
npm start
```

Then open the local URL printed by the server.
