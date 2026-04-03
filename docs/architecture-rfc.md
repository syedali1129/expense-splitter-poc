# Architecture RFC: Deepen the Ledger Boundary

## Problem Space

For a tiny app, the main architectural risk is letting balance math, validation rules, and settlement logic leak into DOM event handlers. That would make the UI harder to reason about and force tests to reach through browser wiring just to verify core financial behavior.

## Candidate Chosen

Use a single deep module, `createLedger()`, as the public business boundary for the app.

### Constraints it satisfies

- Owns people, expenses, validation, balances, and settlements
- Keeps money math in cents behind one interface
- Lets the UI stay mostly declarative and render from snapshots
- Makes test coverage focus on behavior instead of DOM internals

## Recommendation

Keep the current ledger as the primary deep module and avoid splitting it into shallow helpers too early. If the project grows later, the best next extraction is a separate settlement policy module behind the ledger rather than pushing raw balance math into the UI.

## Test Impact

Boundary tests against `createLedger()` replace the need for low-value tests around helper functions or DOM glue. The browser layer can remain lightly tested because the deepest behavior is already covered through the ledger interface.
