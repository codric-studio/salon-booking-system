// ---------- Data ----------
const SERVICES = [
  { id: "cut", name: "Haircut & Style", duration: "45 min", price: 1800, icon: "scissors" },
  { id: "color", name: "Hair Colour", duration: "2 hr", price: 6500, icon: "drop" },
  { id: "mani", name: "Manicure & Pedicure", duration: "1 hr", price: 2200, icon: "hand" },
  { id: "facial", name: "Signature Facial", duration: "50 min", price: 3200, icon: "leaf" },
  { id: "bridal", name: "Bridal Makeup Trial", duration: "1.5 hr", price: 8000, icon: "star" },
  { id: "thread", name: "Threading", duration: "20 min", price: 400, icon: "circle" },
];

const STYLISTS = ["Ayesha", "Hina", "Sana", "Mahnoor"];

const TIMES = [
  "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM",
  "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM",
];

const ICON_PATHS = {
  scissors: '<path d="M6 6L18 18M18 6L6 18M9 12a3 3 0 11-6 0 3 3 0 016 0zM21 12a3 3 0 11-6 0 3 3 0 016 0z" />',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 11-12 0c0-4.5 6-11 6-11z" />',
  hand: '<path d="M8 11V6a2 2 0 114 0v5m0-3a2 2 0 114 0v3m0-1a2 2 0 114 0v5c0 4-2.5 6-6 6s-6-2-7-5l-1.5-4c-.5-1.3.5-2.5 1.7-2.2.6.2 1 .6 1.3 1.2L7 13" />',
  leaf: '<path d="M4 20c8 0 16-6 16-16C10 4 4 12 4 20zM4 20c2-4 5-7 9-9" />',
  star: '<path d="M12 2l2.9 6.6 7.1.7-5.4 4.8 1.6 7-6.2-3.8L5.8 21.1l1.6-7L2 9.3l7.1-.7L12 2z" />',
  circle: '<circle cx="12" cy="12" r="8" />',
};

function iconSvg(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" width="22" height="22">${ICON_PATHS[name]}</svg>`;
}

// ---------- State ----------
const state = {
  step: 0,
  serviceId: null,
  dateKey: null,
  time: null,
  form: { name: "", phone: "", email: "", notes: "" },
  booking: null,
};

const STEP_LABELS = ["Service", "Date & Time", "Your Details", "Confirmed"];

// ---------- Helpers ----------
function nextDays(n) {
  const out = [];
  const today = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    out.push(d);
  }
  return out;
}

function fmtDateKey(d) { return d.toISOString().slice(0, 10); }
function fmtWeekday(d) { return d.toLocaleDateString("en-US", { weekday: "short" }); }
function fmtDayNum(d) { return d.getDate(); }
function fmtMonth(d) { return d.toLocaleDateString("en-US", { month: "short" }); }
function fmtFullDate(d) { return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }); }

// Deterministic "booked" slots per date so the calendar feels alive but stable
function bookedSlotsFor(dateKey) {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  const booked = new Set();
  const count = 2 + (hash % 3);
  for (let i = 0; i < count; i++) {
    booked.add(TIMES[(hash + i * 7) % TIMES.length]);
  }
  return booked;
}

function genRef() {
  const now = new Date();
  const code = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `NS-${now.getMonth() + 1}${now.getDate()}-${code}`;
}

const DAYS = nextDays(14);

function getService() { return SERVICES.find((s) => s.id === state.serviceId); }
function getSelectedDate() { return DAYS.find((d) => fmtDateKey(d) === state.dateKey); }

// ---------- Rendering ----------
function renderSteps() {
  const el = document.getElementById("ns-steps");
  el.innerHTML = STEP_LABELS.map((label, i) => {
    const cls = i === state.step ? "active" : i < state.step ? "done" : "";
    return `<div class="ns-step ${cls}">${label}</div>`;
  }).join("");
}

function showPanel(step) {
  for (let i = 0; i < 4; i++) {
    document.getElementById(`panel-${i}`).hidden = i !== step;
  }
  renderSteps();
}

function renderServices() {
  const grid = document.getElementById("service-grid");
  grid.innerHTML = SERVICES.map((s) => `
    <button class="ns-service-card ${state.serviceId === s.id ? "selected" : ""}" data-id="${s.id}">
      <span class="ns-service-icon">${iconSvg(s.icon)}</span>
      <span>
        <div class="ns-service-name">${s.name}</div>
        <div class="ns-service-meta">${s.duration} · <span class="ns-service-price">Rs ${s.price.toLocaleString()}</span></div>
      </span>
    </button>
  `).join("");

  grid.querySelectorAll(".ns-service-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.serviceId = btn.dataset.id;
      renderServices();
      document.getElementById("btn-to-1").disabled = false;
    });
  });
}

function renderDateStrip() {
  const strip = document.getElementById("date-strip");
  strip.innerHTML = DAYS.map((d) => {
    const key = fmtDateKey(d);
    return `
      <button class="ns-date-pill ${state.dateKey === key ? "selected" : ""}" data-key="${key}">
        <div class="ns-date-weekday">${fmtWeekday(d)}</div>
        <div class="ns-date-num">${fmtDayNum(d)}</div>
        <div class="ns-date-month">${fmtMonth(d)}</div>
      </button>
    `;
  }).join("");

  strip.querySelectorAll(".ns-date-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.dateKey = btn.dataset.key;
      state.time = null;
      renderDateStrip();
      renderTimeGrid();
      updateStep1Continue();
    });
  });
}

function renderTimeGrid() {
  const section = document.getElementById("time-section");
  const grid = document.getElementById("time-grid");

  if (!state.dateKey) {
    section.hidden = true;
    return;
  }
  section.hidden = false;

  const booked = bookedSlotsFor(state.dateKey);
  grid.innerHTML = TIMES.map((t) => {
    const isBooked = booked.has(t);
    const cls = [
      state.time === t ? "selected" : "",
      isBooked ? "booked" : "",
    ].join(" ").trim();
    return `<button class="ns-time-slot ${cls}" data-time="${t}" ${isBooked ? "disabled" : ""}>${t}</button>`;
  }).join("");

  grid.querySelectorAll(".ns-time-slot:not(.booked)").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.time = btn.dataset.time;
      renderTimeGrid();
      updateStep1Continue();
    });
  });
}

function updateStep1Continue() {
  document.getElementById("btn-to-2").disabled = !(state.dateKey && state.time);
}

function renderSummary() {
  const service = getService();
  const date = getSelectedDate();
  document.getElementById("summary").innerHTML = `
    <span><b>${service.name}</b></span>
    <span>${fmtFullDate(date)}</span>
    <span>${state.time}</span>
  `;
}

function clearFormErrors() {
  ["name", "phone", "email"].forEach((f) => {
    const el = document.getElementById(`err-${f}`);
    el.hidden = true;
    el.textContent = "";
  });
}

function validateForm() {
  clearFormErrors();
  const name = document.getElementById("f-name").value.trim();
  const phone = document.getElementById("f-phone").value.trim();
  const email = document.getElementById("f-email").value.trim();
  let valid = true;

  if (!name) {
    showFieldError("name", "Enter your name");
    valid = false;
  }
  if (!/^[\d+\-\s()]{7,}$/.test(phone)) {
    showFieldError("phone", "Enter a valid phone number");
    valid = false;
  }
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    showFieldError("email", "Enter a valid email");
    valid = false;
  }

  return valid;
}

function showFieldError(field, message) {
  const el = document.getElementById(`err-${field}`);
  el.textContent = message;
  el.hidden = false;
}

function renderTicket() {
  const b = state.booking;
  document.getElementById("tk-ref").textContent = `REF ${b.ref}`;
  document.getElementById("tk-service").textContent = b.service.name;
  document.getElementById("tk-date").textContent = fmtFullDate(b.date);
  document.getElementById("tk-time").textContent = b.time;
  document.getElementById("tk-stylist").textContent = b.stylist;
  document.getElementById("tk-duration").textContent = b.service.duration;
  document.getElementById("tk-guest").textContent = b.name;
  document.getElementById("tk-total").textContent = `Rs ${b.service.price.toLocaleString()}`;
  document.getElementById("tk-note").textContent =
    `A confirmation has been sent to ${b.phone}. Please arrive 5 minutes early.`;
}

// ---------- Navigation ----------
function goToStep(step) {
  state.step = step;
  if (step === 2) renderSummary();
  showPanel(step);
}

function resetAll() {
  state.step = 0;
  state.serviceId = null;
  state.dateKey = null;
  state.time = null;
  state.form = { name: "", phone: "", email: "", notes: "" };
  state.booking = null;

  document.getElementById("f-name").value = "";
  document.getElementById("f-phone").value = "";
  document.getElementById("f-email").value = "";
  document.getElementById("f-notes").value = "";
  clearFormErrors();

  document.getElementById("btn-to-1").disabled = true;
  document.getElementById("btn-to-2").disabled = true;

  renderServices();
  renderDateStrip();
  renderTimeGrid();
  goToStep(0);
}

// ---------- Wire up ----------
document.getElementById("btn-to-1").addEventListener("click", () => goToStep(1));
document.getElementById("btn-1-back").addEventListener("click", () => goToStep(0));
document.getElementById("btn-to-2").addEventListener("click", () => goToStep(2));
document.getElementById("btn-2-back").addEventListener("click", () => goToStep(1));
document.getElementById("btn-reset").addEventListener("click", resetAll);

document.getElementById("btn-confirm").addEventListener("click", () => {
  if (!validateForm()) return;

  state.form.name = document.getElementById("f-name").value.trim();
  state.form.phone = document.getElementById("f-phone").value.trim();
  state.form.email = document.getElementById("f-email").value.trim();
  state.form.notes = document.getElementById("f-notes").value.trim();

  state.booking = {
    ref: genRef(),
    service: getService(),
    date: getSelectedDate(),
    time: state.time,
    stylist: STYLISTS[Math.floor(Math.random() * STYLISTS.length)],
    ...state.form,
  };

  renderTicket();
  goToStep(3);
});

// ---------- Init ----------
renderServices();
renderDateStrip();
renderTimeGrid();
showPanel(0);
