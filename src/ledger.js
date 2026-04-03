function normalizeName(name) {
  return String(name ?? "").trim();
}

function uniqueParticipants(participants) {
  return [...new Set(participants.map(normalizeName).filter(Boolean))];
}

function toCents(amountInput) {
  const amount = typeof amountInput === "number" ? amountInput : Number(amountInput);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Amount must be greater than 0.");
  }

  return Math.round(amount * 100);
}

function splitAmount(amountCents, count) {
  const baseShare = Math.floor(amountCents / count);
  const remainder = amountCents % count;

  return Array.from({ length: count }, (_, index) => baseShare + (index < remainder ? 1 : 0));
}

function buildSettlements(balances) {
  const creditors = balances
    .filter((entry) => entry.balanceCents > 0)
    .map((entry) => ({ person: entry.person, amountCents: entry.balanceCents }));
  const debtors = balances
    .filter((entry) => entry.balanceCents < 0)
    .map((entry) => ({ person: entry.person, amountCents: Math.abs(entry.balanceCents) }));

  const settlements = [];
  let creditorIndex = 0;
  let debtorIndex = 0;

  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex];
    const debtor = debtors[debtorIndex];
    const amountCents = Math.min(creditor.amountCents, debtor.amountCents);

    settlements.push({
      from: debtor.person,
      to: creditor.person,
      amountCents
    });

    creditor.amountCents -= amountCents;
    debtor.amountCents -= amountCents;

    if (creditor.amountCents === 0) {
      creditorIndex += 1;
    }

    if (debtor.amountCents === 0) {
      debtorIndex += 1;
    }
  }

  return settlements;
}

export function createLedger(initialPeople = []) {
  const people = [];
  const expenses = [];

  function ensureKnownPerson(name) {
    if (!people.includes(name)) {
      throw new Error(`Unknown person: ${name}`);
    }
  }

  function addPerson(name) {
    const normalized = normalizeName(name);
    if (!normalized) {
      throw new Error("Name is required.");
    }

    if (people.includes(normalized)) {
      throw new Error("Name must be unique.");
    }

    people.push(normalized);
    return normalized;
  }

  function removePerson(name) {
    const normalized = normalizeName(name);
    const personIndex = people.indexOf(normalized);
    if (personIndex === -1) {
      throw new Error(`Unknown person: ${normalized}`);
    }

    const hasLinkedExpense = expenses.some(
      (expense) => expense.payer === normalized || expense.participants.includes(normalized)
    );

    if (hasLinkedExpense) {
      throw new Error("Cannot remove a person already used by an expense.");
    }

    people.splice(personIndex, 1);
  }

  function addExpense({ description, amount, payer, participants }) {
    const normalizedDescription = String(description ?? "").trim();
    const normalizedPayer = normalizeName(payer);
    const normalizedParticipants = uniqueParticipants(participants ?? []);
    const amountCents = toCents(amount);

    if (!normalizedDescription) {
      throw new Error("Description is required.");
    }

    ensureKnownPerson(normalizedPayer);

    if (normalizedParticipants.length === 0) {
      throw new Error("Select at least one participant.");
    }

    normalizedParticipants.forEach(ensureKnownPerson);

    const shares = splitAmount(amountCents, normalizedParticipants.length);
    expenses.push({
      description: normalizedDescription,
      amountCents,
      payer: normalizedPayer,
      participants: normalizedParticipants,
      shares
    });
  }

  function getSnapshot() {
    const balancesByPerson = new Map(people.map((person) => [person, 0]));

    for (const expense of expenses) {
      balancesByPerson.set(
        expense.payer,
        balancesByPerson.get(expense.payer) + expense.amountCents
      );

      expense.participants.forEach((participant, index) => {
        balancesByPerson.set(
          participant,
          balancesByPerson.get(participant) - expense.shares[index]
        );
      });
    }

    const balances = people.map((person) => ({
      person,
      balanceCents: balancesByPerson.get(person)
    }));

    return {
      people: [...people],
      expenses: expenses.map((expense) => ({
        description: expense.description,
        amountCents: expense.amountCents,
        payer: expense.payer,
        participants: [...expense.participants]
      })),
      balances,
      settlements: buildSettlements(balances)
    };
  }

  initialPeople.forEach((person) => addPerson(person));

  return {
    addExpense,
    addPerson,
    getSnapshot,
    removePerson
  };
}
