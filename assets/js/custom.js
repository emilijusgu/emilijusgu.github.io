const form = document.getElementById("contact-form");
const fields = Array.from(form.querySelectorAll("input"));
const submitButton = form.querySelector('button[type="submit"]');
const result = document.getElementById("survey-result");

function fieldError(field) {
  const value = field.value.trim();
  if (field.type === "number") {
    if (field.validity.badInput || !Number.isInteger(field.valueAsNumber) ||
        field.valueAsNumber < 1 || field.valueAsNumber > 10) {
      return "Įrašyk sveikąjį skaičių nuo 1 iki 10.";
    }
  }
  if (!value) return "Užpildyk šį lauką.";
  if (["vardas", "pavarde"].includes(field.name) && !/^\p{L}+$/u.test(field.value)) {
    return "Įrašyk tik raides.";
  }
  if (field.type === "email" && (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
    return "Įrašyk el. paštą, pvz., vardas@pastas.lt.";
  }
  if (field.type === "tel" && !/^6\d{2} \d{5}$/.test(value)) {
    return "Po +370 įrašyk 8 skaitmenis. Pirmasis turi būti 6.";
  }
  return "";
}

function formatPhone(field) {
  const raw = field.value;
  const cursor = field.selectionStart ?? raw.length;
  let digits = raw.replace(/\D/g, "");
  let beforeCursor = raw.slice(0, cursor).replace(/\D/g, "").length;
  if (digits.startsWith("370") && (raw.trim().startsWith("+") || digits.length > 8)) {
    digits = digits.slice(3);
    beforeCursor = Math.max(0, beforeCursor - 3);
  }
  digits = digits.slice(0, 8);
  field.value = digits.slice(0, 3) + (digits.length > 3 ? " " + digits.slice(3) : "");
  const position = Math.min(beforeCursor, digits.length) + (beforeCursor > 3 ? 1 : 0);
  field.setSelectionRange(position, position);
}

function showError(field) {
  const message = fieldError(field);
  document.getElementById(field.id + "-error").textContent = message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
}

function updateButton() {
  submitButton.disabled = fields.some(field => fieldError(field) !== "");
}

for (const field of fields) {
  field.addEventListener("input", () => {
    if (field.type === "tel") formatPhone(field);
    showError(field);
    updateButton();
  });
  field.addEventListener("blur", () => showError(field));
}

form.addEventListener("submit", event => {
  event.preventDefault();
  updateButton();
  if (submitButton.disabled) {
    fields.forEach(showError);
    return;
  }

  const data = {};
  for (const field of fields) {
    data[field.name] = field.type === "number" ? field.valueAsNumber : field.value.trim();
  }
  data.telefonas = "+370 " + data.telefonas;
  console.log(data);

  result.replaceChildren();
  for (const field of fields) {
    const row = document.createElement("p");
    row.textContent = field.labels[0].textContent + ": " + data[field.name];
    result.append(row);
  }
  const average = (data.aiskumas + data.navigacija + data.dizainas) / 3;
  const summary = document.createElement("strong");
  summary.textContent = data.vardas + " " + data.pavarde + ": " +
    average.toLocaleString("lt-LT", { maximumFractionDigits: 2 });
  result.append(summary);
});

form.addEventListener("reset", () => {
  result.replaceChildren();
  for (const field of fields) {
    field.removeAttribute("aria-invalid");
    document.getElementById(field.id + "-error").textContent = "";
  }
  submitButton.disabled = true;
});

updateButton();
