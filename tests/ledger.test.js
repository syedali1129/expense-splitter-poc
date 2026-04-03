import test from "node:test";
import assert from "node:assert/strict";

import { createLedger } from "../src/ledger.js";

test("adds people and rejects empty or duplicate names", () => {
  const ledger = createLedger();

  assert.equal(ledger.addPerson("Avery"), "Avery");
  assert.throws(() => ledger.addPerson(" "), /Name is required/);
  assert.throws(() => ledger.addPerson("Avery"), /Name must be unique/);

  assert.deepEqual(ledger.getSnapshot().people, ["Avery"]);
});

test("records an expense and computes balances in cents", () => {
  const ledger = createLedger(["Avery", "Blair", "Casey"]);

  ledger.addExpense({
    description: "Dinner",
    amount: 42,
    payer: "Avery",
    participants: ["Avery", "Blair", "Casey"]
  });

  assert.deepEqual(ledger.getSnapshot().balances, [
    { person: "Avery", balanceCents: 2800 },
    { person: "Blair", balanceCents: -1400 },
    { person: "Casey", balanceCents: -1400 }
  ]);
});

test("builds a settlement summary from net balances", () => {
  const ledger = createLedger(["Avery", "Blair", "Casey"]);

  ledger.addExpense({
    description: "Dinner",
    amount: 42,
    payer: "Avery",
    participants: ["Avery", "Blair", "Casey"]
  });

  ledger.addExpense({
    description: "Museum",
    amount: 18,
    payer: "Blair",
    participants: ["Blair", "Casey"]
  });

  assert.deepEqual(ledger.getSnapshot().settlements, [
    { from: "Blair", to: "Avery", amountCents: 500 },
    { from: "Casey", to: "Avery", amountCents: 2300 }
  ]);
});

test("prevents removing a person already used by an expense", () => {
  const ledger = createLedger(["Avery", "Blair"]);

  ledger.addExpense({
    description: "Lunch",
    amount: 20,
    payer: "Avery",
    participants: ["Avery", "Blair"]
  });

  assert.throws(() => ledger.removePerson("Avery"), /already used by an expense/);
});
