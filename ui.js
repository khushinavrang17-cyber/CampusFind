import { getItems, addItem, searchItems } from "./api.js";

const itemList = document.getElementById("itemList");
const status = document.getElementById("status");
const refreshBtn = document.getElementById("refreshBtn");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const clearBtn = document.getElementById("clearBtn");
const postForm = document.getElementById("postForm");
const postBtn = document.getElementById("postBtn");
const formStatus = document.getElementById("formStatus");

let loading = false;
let posting = false;
let requestId = 0;
let activeQuery = "";

function setStatus(text) {
  status.textContent = text;
}

function setFormStatus(text, kind) {
  formStatus.textContent = text;
  formStatus.className = "form-status " + kind;
}

function todayLocalISO() {
  return new Date().toISOString().slice(0, 10);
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

function renderItemResults(items) {
  itemList.textContent = "";
  if (items.length === 0) {
    if (activeQuery) {
      setStatus('No items found for "' + activeQuery + '".');
    } else {
      setStatus("No items found.");
    }
    return;
  }
  if (activeQuery) {
    setStatus("Showing " + items.length + " result(s) for \"" + activeQuery + "\"");
  } else {
    setStatus(items.length + " item" + (items.length !== 1 ? "s" : ""));
  }
  for (const item of items) {
    itemList.appendChild(createCard(item));
  }
}

function prependItem(item) {
  const card = createCard(item);
  itemList.prepend(card);
  if (itemList.children.length === 1) {
    setStatus("1 item");
  } else {
    setStatus(itemList.children.length + " items");
  }
}

function updateClearButton() {
  const hasText = (searchInput.value || "").trim().length > 0;
  clearBtn.hidden = !(hasText || activeQuery.length > 0);
}

async function fetchItems(useSearch) {
  if (loading) return;
  requestId++;
  const currentId = requestId;
  loading = true;
  refreshBtn.disabled = true;
  searchBtn.disabled = true;
  setStatus(activeQuery ? "Searching items..." : "Loading...");
  itemList.textContent = "";
  try {
    const items = useSearch ? await searchItems(activeQuery) : await getItems();
    if (currentId !== requestId) return;
    renderItemResults(items);
  } catch (err) {
    if (currentId !== requestId) return;
    setStatus("Error: " + (err && err.message ? err.message : "Unable to load items."));
  } finally {
    if (currentId === requestId) {
      loading = false;
      refreshBtn.disabled = false;
      searchBtn.disabled = false;
    }
  }
}

function resetForm() {
  postForm.reset();
  postForm.elements["date"].value = todayLocalISO();
  setFormStatus("", "");
}

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  activeQuery = (searchInput.value || "").trim();
  updateClearButton();
  fetchItems(true);
});

clearBtn.addEventListener("click", () => {
  searchInput.value = "";
  activeQuery = "";
  updateClearButton();
  fetchItems(false);
});

refreshBtn.addEventListener("click", () => {
  fetchItems(!!activeQuery);
});

function readFormData() {
  const formData = new FormData(postForm);
  const title = (formData.get("title") || "").trim();
  const type = (formData.get("type") || "").trim();
  const location = (formData.get("location") || "").trim();
  const date = (formData.get("date") || "").trim();
  const contact = (formData.get("contact") || "").trim();
  const description = (formData.get("description") || "").trim();
  return { title, type, location, date, contact, description };
}

function validateForm(data) {
  if (!data.title) return "Title is required.";
  if (data.type !== "lost" && data.type !== "found") return "Type must be 'lost' or 'found'.";
  if (!data.location) return "Location is required.";
  if (!data.date) return "Date is required.";
  if (!data.contact) return "Contact is required.";
  return null;
}

postForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (posting) return;

  const data = readFormData();
  const error = validateForm(data);
  if (error) {
    setFormStatus(error, "error");
    return;
  }

  posting = true;
  postBtn.disabled = true;
  postBtn.textContent = "Posting...";
  setFormStatus("", "");

  try {
    const saved = await addItem({
      title: data.title,
      description: data.description,
      type: data.type,
      location: data.location,
      date: data.date,
      contact: data.contact,
    });
    setFormStatus("Item posted successfully!", "success");
    resetForm();
    if (activeQuery) {
      searchInput.value = "";
      activeQuery = "";
      updateClearButton();
      const items = await getItems();
      const filtered = items.filter((i) => i.id !== saved.id);
      filtered.unshift(saved);
      renderItemResults(filtered);
    } else {
      prependItem(saved);
    }
  } catch (err) {
    setFormStatus("Error: " + (err && err.message ? err.message : "Unable to post item."), "error");
  } finally {
    posting = false;
    postBtn.disabled = false;
    postBtn.textContent = "Post Item";
  }
});

resetForm();
updateClearButton();
fetchItems(false);
