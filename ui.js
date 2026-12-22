import { getItems } from "./api.js";

const itemList = document.getElementById("itemList");
const status = document.getElementById("status");
const refreshBtn = document.getElementById("refreshBtn");

let loading = false;

function setStatus(text) {
  status.textContent = text;
}

function createCard(item) {
  const card = document.createElement("article");
  card.className = "item-card";

  const title = document.createElement("h3");
  title.className = "item-title";
  title.textContent = item.title;
  card.appendChild(title);

  const typeBadge = document.createElement("span");
  typeBadge.className = `type-badge type-${item.type}`;
  typeBadge.textContent = item.type;
  card.appendChild(typeBadge);

  if (item.description) {
    const desc = document.createElement("p");
    desc.className = "item-description";
    desc.textContent = item.description;
    card.appendChild(desc);
  }

  const location = document.createElement("p");
  location.className = "item-meta";
  location.textContent = "\u{1F4CD} " + item.location;
  card.appendChild(location);

  const date = document.createElement("p");
  date.className = "item-meta";
  date.textContent = "\u{1F4C5} " + item.date;
  card.appendChild(date);

  const contact = document.createElement("p");
  contact.className = "item-meta";
  contact.textContent = "\u{1F4DE} " + item.contact;
  card.appendChild(contact);

  return card;
}

function renderItems(items) {
  itemList.textContent = "";
  if (items.length === 0) {
    setStatus("No items found.");
    return;
  }
  setStatus(items.length + " item" + (items.length !== 1 ? "s" : ""));
  for (const item of items) {
    itemList.appendChild(createCard(item));
  }
}

async function loadItems() {
  if (loading) return;
  loading = true;
  refreshBtn.disabled = true;
  setStatus("Loading...");
  itemList.textContent = "";
  try {
    const items = await getItems();
    renderItems(items);
  } catch (err) {
    setStatus("Error: " + (err && err.message ? err.message : "Unable to load items."));
  } finally {
    loading = false;
    refreshBtn.disabled = false;
  }
}

refreshBtn.addEventListener("click", loadItems);
loadItems();
