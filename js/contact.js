// Contact page: form checks + sending
//
// To receive messages by email, create a free form at https://formspree.io,
// then paste its address into the form's action="" in contact.html.
// Until then, the form checks the fields and shows a "not connected" note.

const form = document.querySelector(".form");
const status = form.querySelector(".form__status");
const submit = form.querySelector('button[type="submit"]');

// Don't allow picking a date in the past
const dateInput = form.querySelector('input[type="date"]');
if (dateInput) dateInput.min = new Date().toISOString().split("T")[0];

const messages = {
  valueMissing: "Please fill this in.",
  typeMismatch: "Please enter a valid email address.",
  tooShort: "Please tell me a little more.",
};

function checkField(input) {
  const field = input.closest(".field");
  const error = field.querySelector(".field__error");
  let msg = "";
  if (input.validity.valueMissing) msg = messages.valueMissing;
  else if (input.validity.typeMismatch) msg = messages.typeMismatch;
  else if (input.validity.tooShort) msg = messages.tooShort;
  field.classList.toggle("has-error", !!msg);
  input.setAttribute("aria-invalid", !!msg);
  if (error) error.textContent = msg;
  return !msg;
}

const inputs = [...form.querySelectorAll(".field input, .field select, .field textarea")];
inputs.forEach((input) => {
  input.addEventListener("blur", () => checkField(input));
  input.addEventListener("input", () => {
    if (input.closest(".field").classList.contains("has-error")) checkField(input);
  });
});

function setStatus(text, type = "") {
  status.textContent = text;
  status.className = "form__status" + (type ? " is-" + type : "");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const results = inputs.map(checkField);
  if (results.includes(false)) {
    inputs[results.indexOf(false)].focus();
    setStatus("Please check the highlighted fields.", "error");
    return;
  }

  // Spam trap: real people never fill the hidden field
  if (form.querySelector(".form__hp input").value) return;

  if (form.action.includes("YOUR_FORM_ID")) {
    setStatus("Everything looks good! (This form isn't connected to an email service yet, so nothing was sent.)", "success");
    return;
  }

  submit.disabled = true;
  setStatus("Sending…");
  try {
    const res = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error();
    form.reset();
    setStatus("Thank you! Your message is on its way. I'll be in touch soon.", "success");
  } catch {
    setStatus("Sorry, something went wrong. Please try again or email me directly.", "error");
  } finally {
    submit.disabled = false;
  }
});
