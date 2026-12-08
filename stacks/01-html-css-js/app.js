// Northwind Ops demo — JS toggles state and data only; CSS owns every visual.
const DATA = [
  { id: "INV-2041", customer: "Aria Mehta — Bloom Studio", plan: "Growth", status: "Paid", amount: 48210 },
  { id: "INV-2040", customer: "Rohan Shah — NorthPeak Logistics", plan: "Scale", status: "Pending", amount: 96500 },
  { id: "INV-2039", customer: "Sara Iqbal — Fern and Co", plan: "Starter", status: "Failed", amount: 12400 },
  { id: "INV-2038", customer: "Dev Patel — KiranaKart", plan: "Growth", status: "Paid", amount: 51975 },
]
const rowsEl = document.querySelector("#rows")
const wrap = document.querySelector("#table-wrap")
const states = document.querySelector("#state-views")
let asc = true
function renderRows() {
  const sorted = [...DATA].sort((a, b) => asc ? a.amount - b.amount : b.amount - a.amount)
  rowsEl.innerHTML = sorted.map(r => `<tr><td class="mono">${r.id}</td><td>${r.customer}</td><td>${r.plan}</td><td><span class="badge ${r.status === "Pending" ? "badge-warning" : r.status === "Failed" ? "badge-destructive" : ""}">${r.status}</span></td><td class="num mono">Rs. ${r.amount.toLocaleString("en-IN")}</td></tr>`).join("")
}
function showState(kind) {
  wrap.hidden = kind !== "ready"; states.innerHTML = ""
  if (kind === "loading") states.innerHTML = `<div aria-label="Loading invoices"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>`
  if (kind === "empty") states.innerHTML = `<div class="state-box"><p><strong>No invoices match this view</strong></p><p class="muted">Invoices appear here after a customer is added and a plan is assigned.</p><button class="btn btn-primary" id="state-add" type="button">Add a customer</button></div>`
  if (kind === "error") states.innerHTML = `<div class="state-box"><p><strong>Invoices could not be loaded</strong></p><p class="muted">The billing service did not respond. Your data is unchanged.</p><button class="btn btn-outline" id="state-retry" type="button">Try again</button></div>`
  const add = document.querySelector("#state-add"); if (add) add.addEventListener("click", openDialog)
  const retry = document.querySelector("#state-retry"); if (retry) retry.addEventListener("click", () => showState("ready"))
}
document.querySelectorAll("[data-preview]").forEach(b => b.addEventListener("click", () => showState(b.dataset.preview)))
document.querySelector("#sort-amount").addEventListener("click", () => { asc = !asc; renderRows() })
const dialog = document.querySelector("#form-dialog")
function openDialog() { dialog.showModal() }
document.querySelector("#open-dialog").addEventListener("click", openDialog)
document.querySelector("#submit-customer").addEventListener("click", (e) => {
  const name = document.querySelector("#cust-name").value.trim()
  const email = document.querySelector("#cust-email").value
  const err = document.querySelector("#form-error")
  if (!name || !email.includes("@")) { e.preventDefault(); err.hidden = false; err.textContent = "Enter the customer name and a work email with an @ sign so the invite reaches them." } else { showToast("Customer added — " + name + " was added and the invite is on its way.") }
})
const toggle = document.querySelector("#theme-toggle")
toggle.addEventListener("click", () => {
  const dark = document.documentElement.classList.toggle("dark")
  document.documentElement.dataset.theme = dark ? "dark" : "light"
  localStorage.setItem("theme", dark ? "dark" : "light")
})
renderRows()

// Drawer (mobile nav): native dialog gives Escape + backdrop close.
const drawer = document.querySelector("#nav-drawer")
const drawerBtn = document.querySelector("#open-drawer")
drawerBtn.addEventListener("click", () => { drawer.showModal(); drawerBtn.setAttribute("aria-expanded", "true") })
drawer.addEventListener("close", () => drawerBtn.setAttribute("aria-expanded", "false"))
// Account dropdown: native Popover API, with a hidden-toggle fallback.
const accountMenu = document.querySelector("#account-menu")
if (!("showPopover" in HTMLElement.prototype)) {
  document.querySelector("#account-btn").addEventListener("click", () => { accountMenu.hidden = !accountMenu.hidden })
  accountMenu.hidden = true
}
// Toasts: polite live region, auto-dismiss, semantic variants via class.
function showToast(message, variant) {
  const region = document.querySelector("#toast-region")
  const el = document.createElement("div")
  el.className = "toast" + (variant ? " toast-" + variant : "")
  el.textContent = message
  region.appendChild(el)
  setTimeout(() => el.remove(), 5000)
}

// Motion: reveal on scroll + KPI counters. Reduced motion snaps to final state (tokens also collapse durations).
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
function runCounter(el) {
  const target = Number(el.dataset.counter); const prefix = el.dataset.counterPrefix || ""
  if (reducedMotion.matches) { el.textContent = prefix + target.toLocaleString("en-IN"); return }
  const start = performance.now(); const duration = 800
  function tick(now) { const p = Math.min((now - start) / duration, 1); const eased = 1 - Math.pow(1 - p, 3); el.textContent = prefix + Math.round(target * eased).toLocaleString("en-IN"); if (p < 1) requestAnimationFrame(tick) }
  requestAnimationFrame(tick)
}
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-visible"); revealObserver.unobserve(e.target) } })
}, { threshold: 0.1 })
document.querySelectorAll("[data-motion-reveal]").forEach(el => { if (reducedMotion.matches) el.classList.add("is-visible"); else revealObserver.observe(el) })
document.querySelectorAll("[data-counter]").forEach(runCounter)
