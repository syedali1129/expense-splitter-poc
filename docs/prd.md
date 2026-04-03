# Expense Splitter POC PRD

## Problem Statement

For this assignment, we need a very small project that still demonstrates a complete product workflow from discovery through implementation. The user wants a basic expense splitter that is simple enough to finish quickly, while still being concrete enough to show planning, issue breakdown, test-driven development, and architectural refinement.

## Solution

Build a tiny one-page web app where a user can maintain a small list of people, add multiple shared expenses, choose who paid for each expense, select which people participated, and immediately see updated totals and net balances showing who owes whom. The app is intentionally local-only, uses equal splits only, and does not persist data after the browser session ends.

## User Stories

1. As a user, I want to view a small list of people on the page, so that I know who can be included in expenses.
2. As a user, I want to add a new person by name, so that I can tailor the app to my group.
3. As a user, I want to remove a person before using them in expenses, so that I can correct the participant list.
4. As a user, I want to prevent empty or duplicate names, so that the participant list stays usable.
5. As a user, I want to enter an expense description, so that I can recognize what each charge was for.
6. As a user, I want to enter an expense amount, so that the app can calculate the split.
7. As a user, I want to choose who paid an expense, so that the app can assign credit correctly.
8. As a user, I want to select which people participated in an expense, so that only the relevant people share that cost.
9. As a user, I want the app to split each expense equally among participants, so that I get a simple fair default.
10. As a user, I want to add multiple expenses over time, so that I can track a small running trip or meal session.
11. As a user, I want to see the expense list after each entry, so that I can verify what has been recorded.
12. As a user, I want running totals and balances to update immediately, so that I always see the current state.
13. As a user, I want to see each person's net balance, so that I know who should receive money and who should pay.
14. As a user, I want a readable settlement summary, so that I can understand who owes whom without doing manual math.
15. As a user, I want invalid expense submissions rejected, so that bad input does not corrupt the calculation.
16. As a user, I want the app to work without signing in or creating an account, so that it stays lightweight.
17. As a user, I want the app to work entirely in the browser, so that it is easy to demo.
18. As a user, I want data to reset when I refresh the page, so that the POC stays intentionally simple and disposable.

## Implementation Decisions

- The app will be a static one-page web application with a small browser-side state container.
- The core calculation logic will live behind a focused ledger-style module that owns people, expenses, validation, balance calculation, and settlement generation.
- The UI layer will stay thin and delegate business rules to the ledger module rather than spreading calculation logic across DOM handlers.
- Equal splitting only is supported; custom weights, percentages, and uneven shares are out of scope.
- All money values are stored and calculated in cents to avoid floating-point drift in the public behavior.
- Settlement output will be derived from net balances by matching debtors to creditors until balances are resolved.
- People are editable on the page, but removing a person already referenced by an expense will be prevented to avoid invalid historical state in the POC.
- Browser session state is ephemeral only; no backend, database, local storage, or synchronization is included.

## Testing Decisions

- Good tests will verify observable behavior through the public ledger interface, not internal helper functions.
- The highest-value tests cover adding people, rejecting invalid inputs, recording expenses, computing balances, and generating settlement summaries.
- The ledger module will be the main tested boundary because it hides the most logic behind the smallest interface.
- UI wiring will remain thin and lightly exercised by manual verification rather than a large DOM test harness for this POC.
- Tests should read like specifications for user-visible behavior and remain stable even if the internal implementation is reorganized.

## Out of Scope

- Authentication or multi-user collaboration
- Persistence across refreshes or browser sessions
- Backend APIs, databases, or cloud deployment
- Unequal splits, percentages, tax, tips, or currency conversion
- Editing historical expenses after creation
- Mobile app packaging

## Further Notes

- The goal is to demonstrate a compact but complete workflow, not to maximize product scope.
- A deliberately small architecture is still expected to show clean boundaries, tests, and room for future extension.
