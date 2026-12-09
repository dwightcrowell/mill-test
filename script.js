// Logic Truth-Table Quiz
// Each formula has a display text, a list of variables, and a function
// that COMPUTES the result from the variable values (nothing is hardcoded).

const formulas = [
  { text: "P ∧ Q",         vars: ["P", "Q"],      fn: (P, Q) => P && Q },
  { text: "P ∨ Q",         vars: ["P", "Q"],      fn: (P, Q) => P || Q },
  { text: "¬P",            vars: ["P"],           fn: (P) => !P },
  { text: "P → Q",         vars: ["P", "Q"],      fn: (P, Q) => !P || Q },   // implication
  { text: "P ↔ Q",         vars: ["P", "Q"],      fn: (P, Q) => P === Q },   // biconditional
  { text: "¬(P ∨ Q)",      vars: ["P", "Q"],      fn: (P, Q) => !(P || Q) },
  { text: "(P ∧ Q) → R",   vars: ["P", "Q", "R"], fn: (P, Q, R) => !(P && Q) || R },
  { text: "P ∨ (Q ∧ ¬R)",  vars: ["P", "Q", "R"], fn: (P, Q, R) => P || (Q && !R) },
];

// Grab page elements
const formulaEl = document.getElementById("formula");
const theadEl = document.getElementById("thead");
const tbodyEl = document.getElementById("tbody");
const scoreEl = document.getElementById("score");

let current = -1;  // index of the formula being shown
let rows = [];     // one entry per row: { values, expected, select, tr, mark }

const label = (b) => (b ? "T" : "F");

// Build all combinations of true/false for n variables (first row = all T).
function allRows(n) {
  const result = [];
  for (let i = 0; i < 2 ** n; i++) {
    const values = [];
    for (let v = 0; v < n; v++) {
      // Read bit (n-1-v) of i; bit 0 means true so the table starts at TT..T
      values.push(((i >> (n - 1 - v)) & 1) === 0);
    }
    result.push(values);
  }
  return result;
}

// Show a formula and build its empty table
function showFormula(index) {
  current = index;
  const f = formulas[index];
  formulaEl.textContent = f.text;
  scoreEl.textContent = "";

  // Header: one column per variable, plus the answer column
  theadEl.innerHTML = "";
  const headRow = document.createElement("tr");
  [...f.vars, f.text].forEach((name) => {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = name;
    headRow.appendChild(th);
  });
  theadEl.appendChild(headRow);

  // Body: one row per combination
  tbodyEl.innerHTML = "";
  rows = allRows(f.vars.length).map((values, i) => {
    const tr = document.createElement("tr");
    values.forEach((val) => {
      const td = document.createElement("td");
      td.textContent = label(val);
      tr.appendChild(td);
    });

    // Answer cell: a labelled dropdown (keyboard and mobile friendly)
    const td = document.createElement("td");
    const select = document.createElement("select");
    const id = "answer-" + i;
    select.id = id;
    select.setAttribute(
      "aria-label",
      "Result of " + f.text + " when " +
        f.vars.map((n, k) => n + "=" + label(values[k])).join(", ")
    );
    [["", "?"], ["T", "T"], ["F", "F"]].forEach(([value, text]) => {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = text;
      select.appendChild(opt);
    });
    const mark = document.createElement("span"); // shows ✓ / ✗ after checking
    mark.setAttribute("aria-hidden", "true");
    td.append(select, " ", mark);
    tr.appendChild(td);
    tbodyEl.appendChild(tr);

    // Compute the correct answer from the formula's function
    return { values, expected: f.fn(...values), select, tr, mark };
  });
}

// Mark every row and show the score
function checkAnswers() {
  let correct = 0;
  let unanswered = 0;
  rows.forEach((r) => {
    const answer = r.select.value;
    r.tr.classList.remove("correct", "incorrect");
    r.mark.textContent = "";
    r.select.removeAttribute("aria-invalid");
    if (answer === "") { unanswered++; return; }
    if (answer === label(r.expected)) {
      correct++;
      r.tr.classList.add("correct");
      r.mark.textContent = "✓";
    } else {
      r.tr.classList.add("incorrect");
      r.mark.textContent = "✗";
      r.select.setAttribute("aria-invalid", "true");
    }
  });
  scoreEl.textContent = "Score: " + correct + " / " + rows.length +
    (unanswered ? " (" + unanswered + " unanswered)" : "");
}

// Clear answers and feedback
function reset() {
  showFormula(current);
}

// Pick a different formula (random, but never the same one twice in a row)
function nextFormula() {
  let next;
  do {
    next = Math.floor(Math.random() * formulas.length);
  } while (next === current && formulas.length > 1);
  showFormula(next);
}

document.getElementById("check").addEventListener("click", checkAnswers);
document.getElementById("next").addEventListener("click", nextFormula);
document.getElementById("reset").addEventListener("click", reset);

showFormula(0);
