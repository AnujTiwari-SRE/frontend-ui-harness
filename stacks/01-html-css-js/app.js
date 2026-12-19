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
// Theme toggle (default law): system on first load (pre-paint script in
// index.html), explicit choice persisted, every [data-theme-toggle] synced.
function syncThemeToggles() {
  const dark = document.documentElement.dataset.theme === "dark"
  document.querySelectorAll("[data-theme-toggle]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(dark))
    btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme")
    const use = btn.querySelector("use"); if (use) use.setAttribute("href", dark ? "icons.svg#sun" : "icons.svg#moon")
    const label = btn.querySelector("[data-theme-toggle-label]"); if (label) label.textContent = dark ? "Light" : "Dark"
  })
}
function applyTheme(dark, persist) {
  document.documentElement.classList.toggle("dark", dark)
  document.documentElement.dataset.theme = dark ? "dark" : "light"
  document.documentElement.style.colorScheme = dark ? "dark" : "light"
  if (persist) { try { localStorage.setItem("theme", dark ? "dark" : "light") } catch { /* storage unavailable: session-only */ } }
  syncThemeToggles()
}
document.querySelectorAll("[data-theme-toggle]").forEach(btn =>
  btn.addEventListener("click", () => applyTheme(document.documentElement.dataset.theme !== "dark", true)))
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
systemTheme.addEventListener("change", () => {
  let choice = null
  try { choice = localStorage.getItem("theme") } catch { choice = null }
  if (!choice || choice === "system") applyTheme(systemTheme.matches, false)
})
syncThemeToggles()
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

// Public chrome widgets: site drawer, notification bell, file dropzone.
const siteDrawer = document.getElementById("site-drawer")
document.getElementById("open-site-drawer")?.addEventListener("click", () => siteDrawer?.showModal())
document.getElementById("mark-read")?.addEventListener("click", () => {
  const badge = document.getElementById("bell-badge"); if (badge) badge.remove()
  document.getElementById("bell-btn")?.setAttribute("aria-label", "Notifications")
  showToast("All notifications marked as read")
})
const dropzone = document.getElementById("dropzone"); const fileInput = document.getElementById("file-input"); const fileList = document.getElementById("file-list")
const ACCEPTED = [".pdf", ".csv", ".png", ".jpg", ".jpeg"]; const MAX_BYTES = 10 * 1024 * 1024
function addFiles(list) {
  Array.from(list).forEach((file) => {
    const ext = "." + (file.name.split(".").pop() || "").toLowerCase()
    const card = document.createElement("div"); card.className = "file-card"
    if (!ACCEPTED.includes(ext) || file.size > MAX_BYTES) {
      card.innerHTML = ""; const p = document.createElement("p"); p.className = "fname"; p.textContent = file.name + " — " + (!ACCEPTED.includes(ext) ? "only PDF, CSV, PNG or JPG files are accepted." : "file is larger than the 10 MB limit."); card.appendChild(p); fileList.appendChild(card); return
    }
    const name = document.createElement("p"); name.className = "fname"; name.textContent = file.name + " · Ready"
    const remove = document.createElement("button"); remove.className = "btn btn-ghost btn-sm"; remove.type = "button"; remove.textContent = "Remove"; remove.setAttribute("aria-label", "Remove " + file.name)
    remove.addEventListener("click", () => card.remove())
    card.appendChild(name); card.appendChild(remove); fileList.appendChild(card)
  })
}
if (dropzone && fileInput) {
  dropzone.addEventListener("click", () => fileInput.click())
  dropzone.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click() } })
  dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragging") })
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragging"))
  dropzone.addEventListener("drop", (e) => { e.preventDefault(); dropzone.classList.remove("dragging"); addFiles(e.dataTransfer.files) })
  fileInput.addEventListener("change", () => { addFiles(fileInput.files); fileInput.value = "" })
}

// v0 patterns: command palette (Ctrl+K / Cmd+K), copy buttons, code tabs, filter pills.
const palette = document.getElementById("command-palette"); const paletteInput = document.getElementById("palette-input")
function openPalette() { if (palette && !palette.open) { palette.showModal(); paletteInput?.focus() } }
document.addEventListener("keydown", (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette?.open ? palette.close() : openPalette() } })
document.getElementById("open-palette")?.addEventListener("click", openPalette)
paletteInput?.addEventListener("input", () => {
  const q = paletteInput.value.toLowerCase()
  document.querySelectorAll("#palette-list li").forEach((li) => { li.style.display = li.textContent.toLowerCase().includes(q) ? "" : "none" })
})
document.querySelectorAll("[data-copy]").forEach((btn) => btn.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(btn.dataset.copy); const old = btn.textContent; btn.textContent = "Copied"; setTimeout(() => { btn.textContent = old }, 1500) } catch { showToast("Copy failed — select and copy manually") }
}))
document.querySelectorAll(".seg-btn").forEach((btn) => btn.addEventListener("click", () => {
  document.querySelectorAll(".seg-btn").forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-selected", String(b === btn)) })
  document.querySelectorAll("[data-pane]").forEach((p) => { p.hidden = p.dataset.pane !== btn.dataset.tab })
}))
document.querySelectorAll("[data-filter]").forEach((pill) => pill.addEventListener("click", () => {
  document.querySelectorAll("[data-filter]").forEach((p) => { const on = p === pill; p.classList.toggle("is-on", on); p.setAttribute("aria-pressed", String(on)) })
  const note = document.getElementById("filter-note"); if (note) note.textContent = "Showing " + pill.dataset.filter.toLowerCase() + " invoices"
}))

// Plan picker: custom ARIA listbox (Blueprint 13) — never a native select.
const planBtn = document.querySelector("#cust-plan")
const planBox = document.querySelector("#plan-listbox")
const planValue = document.querySelector("#cust-plan-value")
if (planBtn && planBox) {
  planBox.addEventListener("toggle", (e) => {
    planBtn.setAttribute("aria-expanded", e.newState === "open" ? "true" : "false")
    if (e.newState === "open") { const sel = planBox.querySelector('[aria-selected="true"]'); if (sel) sel.focus() }
  })
  planBox.querySelectorAll('[role="option"]').forEach((opt) => {
    opt.addEventListener("click", () => {
      planBox.querySelectorAll('[role="option"]').forEach((o) => o.setAttribute("aria-selected", "false"))
      opt.setAttribute("aria-selected", "true")
      planValue.textContent = opt.textContent.trim()
      planBox.hidePopover(); planBtn.focus()
    })
    opt.addEventListener("keydown", (e) => {
      const opts = [...planBox.querySelectorAll('[role="option"]')]
      const i = opts.indexOf(opt)
      if (e.key === "ArrowDown") { e.preventDefault(); (opts[i + 1] || opts[0]).focus() }
      if (e.key === "ArrowUp") { e.preventDefault(); (opts[i - 1] || opts[opts.length - 1]).focus() }
      if (e.key === "Home") { e.preventDefault(); opts[0].focus() }
      if (e.key === "End") { e.preventDefault(); opts[opts.length - 1].focus() }
    })
  })
}
