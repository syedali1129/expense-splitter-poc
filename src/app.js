import { createLedger } from "./ledger.js";

const defaultPeople = ["Avery", "Blair", "Casey"];
const ledger = createLedger(defaultPeople);

const personForm = document.querySelector("#person-form");
const personNameInput = document.querySelector("#person-name");
const personMessage = document.querySelector("#person-message");
const peopleList = document.querySelector("#people-list");

const expenseForm = document.querySelector("#expense-form");
const expenseMessage = document.querySelector("#expense-message");
const payerSelect = document.querySelector("#expense-payer");
const participantOptions = document.querySelector("#participant-options");
const expensesList = document.querySelector("#expenses-list");
const balancesList = document.querySelector("#balances-list");
const settlementsList = document.querySelector("#settlements-list");

function formatMoney(amountCents) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD"
  }).format(amountCents / 100);
}

function setMessage(element, message, tone = "") {
  element.textContent = message;
  element.className = tone ? `message ${tone}` : "message";
}

function buildParticipantCheckbox(person) {
  const row = document.createElement("label");
  row.className = "checkbox-row";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.name = "participants";
  checkbox.value = person;
  checkbox.checked = true;

  row.append(checkbox, document.createTextNode(person));
  return row;
}

function render() {
  const snapshot = ledger.getSnapshot();

  peopleList.replaceChildren(
    ...snapshot.people.map((person) => {
      const item = document.createElement("li");
      item.className = "chip";

      const label = document.createElement("span");
      label.textContent = person;

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.textContent = "Remove";
      removeButton.addEventListener("click", () => {
        try {
          ledger.removePerson(person);
          setMessage(personMessage, `${person} removed.`, "success");
          setMessage(expenseMessage, "");
          render();
        } catch (error) {
          setMessage(personMessage, error.message, "error");
        }
      });

      item.append(label, removeButton);
      return item;
    })
  );

  payerSelect.replaceChildren(
    ...snapshot.people.map((person) => {
      const option = document.createElement("option");
      option.value = person;
      option.textContent = person;
      return option;
    })
  );

  participantOptions.replaceChildren(
    ...snapshot.people.map((person) => buildParticipantCheckbox(person))
  );

  expensesList.replaceChildren(
    ...snapshot.expenses.map((expense) => {
      const item = document.createElement("li");
      item.className = "card";
      item.innerHTML = `
        <strong>${expense.description}</strong>
        <span>${formatMoney(expense.amountCents)} paid by ${expense.payer}</span>
        <span>Split between ${expense.participants.join(", ")}</span>
      `;
      return item;
    })
  );

  if (snapshot.expenses.length === 0) {
    const empty = document.createElement("li");
    empty.className = "card";
    empty.textContent = "No expenses yet.";
    expensesList.replaceChildren(empty);
  }

  balancesList.replaceChildren(
    ...snapshot.balances.map((balance) => {
      const item = document.createElement("li");
      item.className = "card";
      const moneyClass = balance.balanceCents >= 0 ? "money-positive" : "money-negative";
      item.innerHTML = `
        <strong>${balance.person}</strong>
        <span class="${moneyClass}">${formatMoney(balance.balanceCents)}</span>
      `;
      return item;
    })
  );

  if (snapshot.settlements.length === 0) {
    const empty = document.createElement("li");
    empty.className = "card";
    empty.textContent = "Everyone is settled.";
    settlementsList.replaceChildren(empty);
  } else {
    settlementsList.replaceChildren(
      ...snapshot.settlements.map((settlement) => {
        const item = document.createElement("li");
        item.className = "card";
        item.innerHTML = `
          <strong>${settlement.from} owes ${settlement.to}</strong>
          <span>${formatMoney(settlement.amountCents)}</span>
        `;
        return item;
      })
    );
  }
}

personForm.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    const person = ledger.addPerson(personNameInput.value);
    personForm.reset();
    setMessage(personMessage, `${person} added.`, "success");
    render();
  } catch (error) {
    setMessage(personMessage, error.message, "error");
  }
});

expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(expenseForm);
  const participants = formData.getAll("participants");

  try {
    ledger.addExpense({
      description: formData.get("description"),
      amount: formData.get("amount"),
      payer: formData.get("payer"),
      participants
    });

    expenseForm.reset();
    setMessage(expenseMessage, "Expense added.", "success");
    render();
  } catch (error) {
    setMessage(expenseMessage, error.message, "error");
  }
});

render();
