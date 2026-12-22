import { getItems, addItem, searchItems } from "./api.js";

/* ---------------- DOM refs ---------------- */
const itemGrid = document.getElementById("itemGrid");
const itemTableWrap = document.getElementById("itemTableWrap");
const itemTableBody = itemTableQueryTableBody();
const status = document.getElementById("status");
const toast = document.getElementById("toast");

const kpiTotal = document.getElementById("kpiTotal");
const kpiLost = document.getElementById("kpiLost");
const kpiFound = document.getElementById("kpiFound");
const kpiZone = document.getElementById("kpiZone");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const clearBtn = document.getElementById("clearBtn");
const refreshBtn = document.getElementById("refreshBtn");
const typeTabs = document.getElementById("typeTabs");
const zoneChips = document.getElementById("zoneChips");
const viewBtns = document.querySelectorAll(".view-btn");

const postForm = document.getElementById("postForm");
const postBtn = document.getElementById("postBtn");
const formStatus = document.getElementById("formStatus");
const segButtons = document.querySelectorAll(".post-panel .seg");
const typeHidden = postForm.elements["type"];
const locChips = document.querySelectorAll(".loc-chip");

const recordModal = document.getElementById("recordModal");
const recordClose = document.getElementById("recordClose");
const recordCloseBtn = document.getElementById("recordCloseBtn");
const recordRef = document.getElementById("recordRef");
const recordPill = document.getElementById("recordPill");
const recordTitle = document.getElementById("recordTitle");
const recordLocation = document.getElementById("recordLocation");
const recordDate = document.getElementById("recordDate");
const recordContact = document.getElementById("recordContact");
const recordDescription = document.getElementById("recordDescription");
const copyRecordBtn = document.getElementById("copyRecordBtn");
const printRecordBtn = document.getElementById("printRecordBtn");

const csvBtn = document.getElementById("csvBtn");
const openPostBtn = document.getElementById("openPostBtn");

/* ---------------- State ---------------- */
let items = [];
let activeQuery = "";
let activeType = "all";
let activeZone = "";
let activeView = "grid";
let loading = false;
let posting = false;
let requestId = 0;

const LOCATION_SUGGESTIONS = [
  "CSE Department", "Central Library", "Main Canteen", "Admin Block",
  "Science Block", "Hostel Wing B", "Sports Complex", "Auditorium",
];

function itemTableQueryTableBody() {
  return document.querySelector("#itemTable tbody");
}

/* ---------------- Animated keyword illustrations ---------------- */
const C = "#E15B78"; // brand coral
const D = "#57534E"; // dark slate
const B = "#E8DFD3"; // warm fill
const I = "#1E1B18"; // ink

function keywordFor(title, description) {
  const t = ((title || "") + " " + (description || "")).toLowerCase();
  if (/calculator|calc|scientific|ti-|casio/.test(t)) return "calculator";
  if (/laptop|phone|mobile|iphone|android|charger|mouse|headphone|earbud|tablet|ipad|electronics|headset/.test(t)) return "device";
  if (/bottle|water|flask|tumbler|cup|mug/.test(t)) return "bottle";
  if (/id|identity|card|lanyard|wallet|pass/.test(t)) return "id";
  if (/bag|backpack|tote|satchel|purse|handbag/.test(t)) return "bag";
  if (/key/.test(t)) return "keys";
  if (/book|notebook|textbook|notepad|diary|register|folder/.test(t)) return "book";
  if (/watch|wristwatch/.test(t)) return "watch";
  if (/umbrella/.test(t)) return "umbrella";
  return "campus";
}

function iconSVG(kind, size = 24) {
  const s = size;
  const scale = s / 24;
  const X = (n) => n * scale;
  const common = `<rect width="${s}" height="${s}" rx="${X(7)}" fill="${B}"/>`;

  const parts = {
    calculator: `
      ${common}
      <rect x="${X(4)}" y="${X(4)}" width="${X(16)}" height="${X(5)}" rx="${X(1)}" fill="${I}" class="visual-pulse calc-screen"/>
      <circle cx="${X(6.5)}" cy="${X(10)}" r="${X(1.3)}" fill="${C}"/>
      <circle cx="${X(10.5)}" cy="${X(10)}" r="${X(1.3)}" fill="${C}"/>
      <circle cx="${X(14.5)}" cy="${X(10)}" r="${X(1.3)}" fill="${C}"/>
      <circle cx="${X(18.5)}" cy="${X(10)}" r="${X(1.3)}" fill="${C}"/>
      <circle cx="${X(6.5)}" cy="${X(13)}" r="${X(1.3)}" fill="${C}"/>
      <circle cx="${X(10.5)}" cy="${X(13)}" r="${X(1.3)}" fill="${C}"/>
      <circle cx="${X(14.5)}" cy="${X(13)}" r="${X(1.3)}" fill="${C}"/>
      <circle cx="${X(18.5)}" cy="${X(13)}" r="${X(1.3)}" fill="${C}"/>
    `,
    device: `
      ${common}
      <rect x="${X(4)}" y="${X(3)}" width="${X(16)}" height="${X(11)}" rx="${X(2)}" fill="${I}"/>
      <rect x="${X(7)}" y="${X(6)}" width="${X(10)}" height="${X(5)}" rx="${X(1)}" fill="${B}" class="visual-pulse"/>
      <rect x="${X(10)}" y="${X(15.5)}" width="${X(4)}" height="${X(1.2)}" rx="${X(0.6)}" fill="${D}"/>
    `,
    bottle: `
      ${common}
      <path d="M${X(10)} ${X(5)} L${X(14)} ${X(5)} L${X(15)} ${X(9)} L${X(15)} ${X(16)} L${X(9)} ${X(16)} L${X(9)} ${X(9)} Z" fill="${C}"/>
      <rect x="${X(10.5)}" y="${X(2)}" width="${X(3)}" height="${X(3)}" rx="${X(0.5)}" fill="${D}"/>
      <ellipse cx="${X(12)}" cy="${X(12.5)}" rx="${X(4)}" ry="${X(2.5)}" fill="none" stroke="${D}" stroke-width="${X(0.5)}"/>
    `,
    id: `
      ${common}
      <rect x="${X(4)}" y="${X(4)}" width="${X(16)}" height="${X(16)}" rx="${X(1)}" fill="${I}"/>
      <circle cx="${X(7)}" cy="${X(7)}" r="${X(1.5)}" fill="${B}"/>
      <rect x="${X(7)}" y="${X(10)}" width="${X(10)}" height="${X(2)}" rx="${X(1)}" fill="${B}" class="visual-pulse"/>
      <rect x="${X(7)}" y="${X(13)}" width="${X(6)}" height="${X(2)}" rx="${X(1)}" fill="${B}" class="visual-pulse"/>
    `,
    bag: `
      ${common}
      <path d="M${X(7)} ${X(17)} Q${X(7)} ${X(5)} ${X(12)} ${X(5)} Q${X(17)} ${X(5)} ${X(17)} ${X(17)} L${X(15)} ${X(17)} Q${X(15)} ${X(11)} ${X(12)} ${X(11)} Q${X(9)} ${X(11)} ${X(9)} ${X(17)} Z" fill="${C}"/>
      <path d="M${X(10)} ${X(4)} Q${X(10)} ${X(1)} ${X(14)} ${X(1)} Q${X(14)} ${X(4)} ${X(10)} ${X(4)}" fill="none" stroke="${D}" stroke-width="${X(0.8)}" stroke-linecap="round"/>
    `,
    keys: `
      ${common}
      <circle cx="${X(10)}" cy="${X(8)}" r="${X(2.5)}" fill="none" stroke="${C}" stroke-width="${X(1.2)}"/>
      <line x1="${X(10)}" y1="${X(10.5)}" x2="${X(10)}" y2="${X(17)}" stroke="${D}" stroke-width="${X(1.2)}" stroke-linecap="round"/>
      <rect x="${X(9.4)}" y="${X(17)}" width="${X(1.2)}" height="${X(3)}" rx="${X(0.6)}" fill="${D}"/>
      <circle cx="${X(17)}" cy="${X(14)}" r="${X(2)}" fill="none" stroke="${C}" stroke-width="${X(1.2)}"/>
      <line x1="${X(17)}" y1="${X(16)}" x2="${X(17)}" y2="${X(20)}" stroke="${D}" stroke-width="${X(1.2)}" stroke-linecap="round"/>
    `,
    book: `
      ${common}
      <rect x="${X(4)}" y="${X(4)}" width="${X(14)}" height="${X(16)}" rx="${X(1)}" fill="${I}"/>
      <rect x="${X(4)}" y="${X(4)}" width="${X(1.5)}" height="${X(16)}" fill="${D}"/>
      <rect x="${X(9)}" y="${X(8)}" width="${X(7)}" height="${X(2)}" rx="${X(0.5)}" fill="${B}" class="visual-pulse"/>
      <rect x="${X(9)}" y="${X(11)}" width="${X(4)}" height="${X(2)}" rx="${X(0.5)}" fill="${B}" class="visual-pulse"/>
      <path d="M${X(18)} ${X(4)} L${X(20)} ${X(8)} L${X(20)} ${X(20)} L${X(18)} ${X(16)} Z" fill="${C}"/>
    `,
    watch: `
      ${common}
      <circle cx="${X(12)}" cy="${X(12)}" r="${X(6)}" fill="none" stroke="${D}" stroke-width="${X(1.2)}"/>
      <circle cx="${X(12)}" cy="${X(12)}" r="${X(3.5)}" fill="${B}"/>
      <rect x="${X(10.5)}" y="${X(9.5)}" width="${X(3)}" height="${X(5)}" rx="${X(0.5)}" fill="${I}" class="visual-pulse"/>
      <rect x="${X(8)}" y="${X(3)}" width="${X(1.4)}" height="${X(2.5)}" rx="${X(0.5)}" fill="${D}"/>
      <rect x="${X(14.6)}" y="${X(3)}" width="${X(1.4)}" height="${X(2.5)}" rx="${X(0.5)}" fill="${D}"/>
    `,
    umbrella: `
      ${common}
      <path d="M${X(6)} ${X(10)} Q${X(12)} ${X(3)} ${X(18)} ${X(10)}" fill="none" stroke="${C}" stroke-width="${X(1.4)}" stroke-linecap="round"/>
      <path d="M${X(12)} ${X(10)} L${X(12)} ${X(19)}" stroke="${D}" stroke-width="${X(1.2)}" stroke-linecap="round"/>
      <circle cx="${X(12)}" cy="${X(19.5)}" r="${X(1.2)}" fill="${D}"/>
    `,
    campus: `
      ${common}
      <path d="M${X(6)} ${X(17)} Q${X(6)} ${X(6)} ${X(12)} ${X(6)} Q${X(18)} ${X(6)} ${X(18)} ${X(17)} L${X(16)} ${X(17)} Q${X(16)} ${X(11)} ${X(12)} ${X(11)} Q${X(8)} ${X(11)} ${X(8)} ${X(17)} Z" fill="${C}"/>
      <circle cx="${X(12)}" cy="${X(11)}" r="${X(1.5)}" fill="${B}" class="visual-pulse"/>
      <rect x="${X(10)}" y="${X(14)}" width="${X(4)}" height="${X(1.2)}" rx="${X(0.6)}" fill="${D}"/>
    `,
  };

  const inner = parts[kind] || parts.campus;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">${inner}</svg>`;
}

/* ---------------- Render helpers ---------------- */
function todayLocalISO() { return new Date().toISOString().slice(0, 10); }

function refFor(index) { return "#CF-" + String(index + 1).padStart(2, "0"); }

function topZone(list) {
  const counts = {};
  for (const it of list) counts[it.location] = (counts[it.location] || 0) + 1;
  let best = null, bestN = 0;
  for (const [loc, n] of Object.entries(counts)) {
    if (n > bestN) { best = loc; bestN = n; }
  }
  return best ? best + " (" + bestN + " reports)" : "\u2014";
}

function zoneList(list) {
  const seen = new Set(), zones = [];
  for (const it of list) {
    if (!it.location || seen.has(it.location)) continue;
    seen.add(it.location);
    zones.push(it.location);
  }
  return zones.sort();
}

function formatDate(d) {
  if (!d) return "\u2014";
  return new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

function copyText(text) { return navigator.clipboard.writeText(text); }

/* ---------------- Render ---------------- */
function render() {
  const filtered = items.filter(it => {
    if (activeType !== "all" && it.type !== activeType) return false;
    if (activeZone && it.location !== activeZone) return false;
    if (activeQuery) {
      const q = activeQuery.toLowerCase();
      const ref = refFor(items.indexOf(it)).toLowerCase();
      return (
        String(it.title || "").toLowerCase().includes(q) ||
        String(it.location || "").toLowerCase().includes(q) ||
        ref.includes(q) ||
        String(it.description || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const lostN = items.filter(i => i.type === "lost").length;
  const foundN = items.filter(i => i.type === "found").length;
  kpiTotal.textContent = items.length;
  kpiLost.textContent = lostN;
  kpiFound.textContent = foundN;
  kpiZone.textContent = topZone(items);

  document.getElementById("tabAll").textContent = items.length;
  document.getElementById("tabLost").textContent = lostN;
  document.getElementById("tabFound").textContent = foundN;

  renderZones(items);
  renderList(filtered);
  setStatus(filtered.length, items.length);
}

function renderZones(list) {
  zoneChips.textContent = "";
  const allChip = document.createElement("button");
  allChip.type = "button";
  allChip.className = "zone-chip" + (activeZone ? "" : " active");
  allChip.textContent = "All Zones";
  allChip.addEventListener("click", () => { activeZone = ""; render(); });
  zoneChips.appendChild(allChip);
  for (const zone of zoneList(list)) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "zone-chip" + (activeZone === zone ? " active" : "");
    chip.textContent = zone;
    chip.addEventListener("click", () => { activeZone = zone; render(); });
    zoneChips.appendChild(chip);
  }
}

function renderList(list) {
  if (activeView === "grid") {
    itemGrid.classList.remove("hidden");
    itemTableWrap.classList.add("hidden");
    renderGrid(list);
  } else {
    itemGrid.classList.add("hidden");
    itemTableWrap.classList.remove("hidden");
    renderTable(list);
  }
}

function renderGrid(list) {
  itemGrid.textContent = "";
  if (list.length === 0) {
    itemGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:40px;">No matching records.</div>';
    return;
  }
  list.forEach((it, i) => {
    const idx = items.indexOf(it);
    itemGrid.appendChild(gridCard(it, idx));
  });
}

function gridCard(it, idx) {
  const card = document.createElement("article");
  card.className = "item-card";

  const thumbWrap = document.createElement("div");
  thumbWrap.className = "visual-wrap";
  thumbWrap.innerHTML = iconSVG(keywordFor(it.title, it.description), 130);
  card.appendChild(thumbWrap);

  const body = document.createElement("div");
  body.className = "item-body";

  const head = document.createElement("div");
  head.className = "item-head";
  const ref = document.createElement("span");
  ref.className = "item-ref";
  ref.textContent = refFor(idx);
  head.appendChild(ref);
  const pill = document.createElement("span");
  pill.className = "item-pill item-pill-" + it.type;
  pill.textContent = it.type;
  head.appendChild(pill);
  body.appendChild(head);

  const title = document.createElement("h3");
  title.className = "item-title";
  title.textContent = it.title;
  body.appendChild(title);

  const loc = document.createElement("p");
  loc.className = "item-loc";
  loc.innerHTML = "<span>\u2630\uFE0F</span> " + it.location;
  body.appendChild(loc);

  const date = document.createElement("p");
  date.className = "item-meta";
  date.innerHTML = "<span>\uD83D\uDCC5</span> " + formatDate(it.date);
  body.appendChild(date);

  const contact = document.createElement("p");
  contact.className = "item-meta";
  contact.innerHTML = "<span>\uD83D\uDCE2</span> " + it.contact;
  body.appendChild(contact);

  const actions = document.createElement("div");
  actions.className = "item-actions";
  const copy = document.createElement("button");
  copy.textContent = "Copy Contact";
  copy.addEventListener("click", (ev) => { ev.stopPropagation(); copyContact(it.contact); });
  const view = document.createElement("button");
  view.textContent = "View Record";
  view.addEventListener("click", (ev) => { ev.stopPropagation(); openRecord(it, idx); });
  actions.appendChild(copy);
  actions.appendChild(view);
  body.appendChild(actions);

  card.appendChild(body);
  card.addEventListener("click", () => openRecord(it, idx));
  return card;
}

function renderTable(list) {
  itemTableBody.textContent = "";
  if (list.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 7;
    td.textContent = "No matching records.";
    td.style.textAlign = "center";
    td.style.color = "var(--muted)";
    td.style.padding = "24px";
    tr.appendChild(td);
    itemTableBody.appendChild(tr);
    return;
  }
  list.forEach((it, i) => {
    const idx = items.indexOf(it);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="td-ref">${refFor(idx)}</td>
      <td class="td-visual">${iconSVG(keywordFor(it.title, it.description), 26)}</td>
      <td><strong>${escapeHtml(it.title)}</strong></td>
      <td><span class="td-pill td-pill-${it.type}">${it.type}</span></td>
      <td>${escapeHtml(it.location)}</td>
      <td>${formatDate(it.date)}</td>
      <td>${escapeHtml(it.contact)}</td>
      <td class="td-actions">
        <button class="copy-tbl">Copy</button>
        <button class="view-tbl">View</button>
      </td>
    `;
    tr.querySelector(".copy-tbl").addEventListener("click", (ev) => { ev.stopPropagation(); copyContact(it.contact); });
    tr.querySelector(".view-tbl").addEventListener("click", (ev) => { ev.stopPropagation(); openRecord(it, idx); });
    itemTableBody.appendChild(tr);
  });
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function setStatus(shown, total) {
  if (activeQuery) {
    status.textContent = `Showing ${shown} of ${total} record(s) for "${activeQuery}"`;
  } else if (activeType !== "all" || activeZone) {
    status.textContent = `${shown} record(s) filtered`;
  } else {
    status.textContent = `${total} record(s) logged`;
  }
}

/* ---------------- Record modal ---------------- */
function openRecord(it, idx) {
  recordRef.textContent = refFor(idx);
  recordPill.textContent = it.type;
  recordPill.className = "record-pill record-pill-" + it.type;
  recordTitle.textContent = it.title;
  recordLocation.textContent = it.location;
  recordDate.textContent = formatDate(it.date);
  recordContact.textContent = it.contact;
  recordDescription.textContent = it.description || "\u2014";
  document.getElementById("recordPreview").innerHTML = iconSVG(keywordFor(it.title, it.description), 120);
  recordModal.showModal();
}

function closeRecord() { recordModal.close(); }

copyRecordBtn.addEventListener("click", async () => {
  const summary = [
    `Ref: ${recordRef.textContent}`,
    `Title: ${recordTitle.textContent}`,
    `Type: ${recordPill.textContent}`,
    `Location: ${recordLocation.textContent}`,
    `Date: ${recordDate.textContent}`,
    `Contact: ${recordContact.textContent}`,
    `Description: ${recordDescription.textContent}`,
  ].join("\n");
  try { await copyText(summary); showToast("Record summary copied"); }
  catch (e) { showToast("Copy failed"); }
});

printRecordBtn.addEventListener("click", () => { window.print(); });

[recordClose, recordCloseBtn].forEach(b => b.addEventListener("click", closeRecord));
recordModal.addEventListener("click", (e) => { if (e.target === recordModal) closeRecord(); });

function copyContact(contact) {
  copyText(contact).then(() => showToast("Contact copied")).catch(() => showToast("Copy failed"));
}

/* ---------------- CSV export ---------------- */
csvBtn.addEventListener("click", () => {
  const rows = items.map((it, i) => [
    refFor(i),
    it.title,
    it.type,
    it.location,
    it.date,
    it.contact,
    it.description || "",
  ]);
  const csv = ["Ref ID,Title,Type,Location,Date,Contact,Description", ...rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `CampusFind_Report_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("CSV report downloaded");
});

/* ---------------- Fetch ---------------- */
async function fetchItems(useSearch) {
  if (loading) return;
  requestId++;
  const currentId = requestId;
  loading = true;
  refreshBtn.disabled = true;
  searchBtn.disabled = true;
  status.textContent = activeQuery ? "Searching records..." : "Loading...";
  itemGrid.textContent = "";
  itemTableBody.textContent = "";
  try {
    const data = useSearch ? await searchItems(activeQuery) : await getItems();
    if (currentId !== requestId) return;
    items = Array.isArray(data) ? data : [];
    render();
  } catch (err) {
    if (currentId !== requestId) return;
    status.textContent = "Error: " + (err && err.message ? err.message : "Unable to load records.");
  } finally {
    if (currentId === requestId) {
      loading = false;
      refreshBtn.disabled = false;
      searchBtn.disabled = false;
    }
  }
}

/* ---------------- Submission form ---------------- */
function resetForm() {
  postForm.reset();
  typeHidden.value = "lost";
  segButtons.forEach(b => b.classList.toggle("active", b.dataset.type === "lost"));
  postForm.elements["date"].value = new Date().toISOString().slice(0, 10);
  setFormStatus("");
  locChips.forEach(c => c.classList.remove("active"));
}

function setFormStatus(text) {
  formStatus.textContent = text;
  formStatus.className = "form-status " + (text ? (text.startsWith("Item") ? "success" : "error") : "");
}

segButtons.forEach(b => {
  b.addEventListener("click", () => {
    typeHidden.value = b.dataset.type;
    segButtons.forEach(x => x.classList.toggle("active", x === b));
  });
});

locChips.forEach(c => {
  c.addEventListener("click", () => {
    postForm.elements["location"].value = c.dataset.value;
    locChips.forEach(x => x.classList.toggle("active", x === c));
  });
});

openPostBtn.addEventListener("click", () => {
  document.querySelector(".post-panel").scrollIntoView({ behavior: "smooth", block: "start" });
});

postForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (posting) return;

  const formData = new FormData(postForm);
  const payload = {
    title: (formData.get("title") || "").trim(),
    description: (formData.get("description") || "").trim(),
    type: typeHidden.value,
    location: (formData.get("location") || "").trim(),
    date: (formData.get("date") || "").trim(),
    contact: (formData.get("contact") || "").trim(),
  };

  if (!payload.title) { setFormStatus("Title is required."); return; }
  if (payload.type !== "lost" && payload.type !== "found") { setFormStatus("Type must be Lost or Found."); return; }
  if (!payload.location) { setFormStatus("Location is required."); return; }
  if (!payload.date) { setFormStatus("Date is required."); return; }
  if (!payload.contact) { setFormStatus("Contact is required."); return; }

  posting = true;
  postBtn.disabled = true;
  postBtn.textContent = "Submitting...";
  setFormStatus("");

  try {
    const saved = await addItem({
      title: payload.title,
      description: payload.description,
      type: payload.type,
      location: payload.location,
      date: payload.date,
      contact: payload.contact,
    });
    setFormStatus("Item submitted successfully.");
    resetForm();
    activeQuery = "";
    searchInput.value = "";
    activeType = "all";
    document.querySelectorAll("#typeTabs .seg").forEach(b => b.classList.toggle("active", b.dataset.type === "all"));
    activeZone = "";
    await fetchItems(false);
    showToast("Report logged successfully");
  } catch (err) {
    setFormStatus("Error: " + (err && err.message ? err.message : "Unable to submit report."));
  } finally {
    posting = false;
    postBtn.disabled = false;
    postBtn.textContent = "Submit Report";
  }
});

/* ---------------- Toolbar wiring ---------------- */
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  activeQuery = (searchInput.value || "").trim();
  clearBtn.hidden = !activeQuery;
  fetchItems(true);
});

clearBtn.addEventListener("click", () => {
  searchInput.value = "";
  activeQuery = "";
  clearBtn.hidden = true;
  fetchItems(false);
});

refreshBtn.addEventListener("click", () => fetchItems(!!activeQuery));

document.querySelectorAll("#typeTabs .seg").forEach(b => {
  b.addEventListener("click", () => {
    activeType = b.dataset.type;
    document.querySelectorAll("#typeTabs .seg").forEach(x => x.classList.toggle("active", x === b));
    render();
  });
});

viewBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    activeView = btn.dataset.view;
    viewBtns.forEach(b => b.classList.toggle("active", b === btn));
    render();
  });
});

/* ---------------- Boot ---------------- */
resetForm();
fetchItems(false);
