const STORAGE_KEYS = {
  inventory: "homestock_inventory_v1",
  shopping: "homestock_shopping_v1"
};

let inventory = loadData(STORAGE_KEYS.inventory, []);
let shoppingItems = loadData(STORAGE_KEYS.shopping, []);
let editingId = null;

const $ = (id) => document.getElementById(id);
const today = new Date();
today.setHours(0, 0, 0, 0);

const categoryEmoji = {
  "Vegetables": "🥕", "Fruits": "🍎", "Dairy": "🥛",
  "Grains": "🌾", "Snacks": "🍪", "Beverages": "🧃",
  "Household": "🧽", "Personal care": "🧴", "Other": "📦"
};

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error("Could not read saved data:", error);
    return fallback;
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(inventory));
    localStorage.setItem(STORAGE_KEYS.shopping, JSON.stringify(shoppingItems));
  } catch (error) {
    alert("Browser storage is full or unavailable. Please export your data and check browser settings.");
  }
}

function dateOnly(value) {
  if (!value) return null;
  const parts = value.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  date.setHours(0, 0, 0, 0);
  return date;
}

function daysUntil(dateString) {
  const expiry = dateOnly(dateString);
  if (!expiry) return null;
  return Math.round((expiry - today) / 86400000);
}

function getStatus(item) {
  if (item.expiryDate) {
    const days = daysUntil(item.expiryDate);
    if (days < 0) return { key: "expired", label: "Expired" };
    if (days <= 7) return { key: "expiring", label: days === 0 ? "Expires today" : `Expires in ${days}d` };
  }
  if (Number(item.quantity) <= Number(item.threshold)) {
    return { key: "low", label: "Low stock" };
  }
  return { key: "good", label: "In stock" };
}

function formatDate(dateString) {
  if (!dateString) return "—";
  const date = dateOnly(dateString);
  return date ? date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function openAddDialog() {
  editingId = null;
  $("itemForm").reset();
  $("itemId").value = "";
  $("dialogTitle").textContent = "Add inventory item";
  $("saveItemBtn").textContent = "Save item";
  $("itemThreshold").value = "1";
  $("itemDialog").showModal();
  $("itemName").focus();
}

function openEditDialog(id) {
  const item = inventory.find(entry => entry.id === id);
  if (!item) return;
  editingId = id;
  $("itemId").value = id;
  $("itemName").value = item.name;
  $("itemCategory").value = item.category;
  $("itemUnit").value = item.unit;
  $("itemQuantity").value = item.quantity;
  $("itemThreshold").value = item.threshold;
  $("itemExpiry").value = item.expiryDate || "";
  $("dialogTitle").textContent = "Edit inventory item";
  $("saveItemBtn").textContent = "Update item";
  $("itemDialog").showModal();
}

function saveInventoryItem(event) {
  event.preventDefault();
  const name = $("itemName").value.trim();
  const quantity = Number($("itemQuantity").value);
  const threshold = Number($("itemThreshold").value);
  const expiryDate = $("itemExpiry").value;

  if (!name || !Number.isFinite(quantity) || quantity < 0 ||
      !Number.isFinite(threshold) || threshold < 0) {
    alert("Enter a valid name, quantity and low-stock threshold.");
    return;
  }
  if (expiryDate && !dateOnly(expiryDate)) {
    alert("Please enter a valid expiry date.");
    return;
  }

  const item = {
    id: editingId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    name,
    category: $("itemCategory").value,
    unit: $("itemUnit").value,
    quantity,
    threshold,
    expiryDate
  };

  if (editingId) {
    const index = inventory.findIndex(entry => entry.id === editingId);
    if (index !== -1) inventory[index] = item;
  } else {
    inventory.unshift(item);
  }

  saveData();
  $("itemDialog").close();
  renderAll();
}

function deleteInventoryItem(id) {
  const item = inventory.find(entry => entry.id === id);
  if (!item || !confirm(`Remove "${item.name}" from your inventory?`)) return;
  inventory = inventory.filter(entry => entry.id !== id);
  saveData();
  renderAll();
}

function addToShoppingList(name) {
  const cleanName = name.trim();
  if (!cleanName) return;
  const exists = shoppingItems.some(item =>
    item.name.toLowerCase() === cleanName.toLowerCase() && !item.done
  );
  if (exists) {
    alert("This item is already on your shopping list.");
    return;
  }
  shoppingItems.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: cleanName,
    done: false
  });
  saveData();
  renderShoppingList();
  updateSummary();
}

function addLowStockToShoppingList(id) {
  const item = inventory.find(entry => entry.id === id);
  if (item) addToShoppingList(item.name);
}

function renderInventory() {
  const query = $("searchInput").value.trim().toLowerCase();
  const category = $("categoryFilter").value;
  const filter = $("statusFilter").value;

  const filtered = inventory.filter(item => {
    const status = getStatus(item).key;
    const matchesSearch = item.name.toLowerCase().includes(query);
    const matchesCategory = category === "all" || item.category === category;
    const matchesStatus =
      filter === "all" ||
      (filter === "low" && status === "low") ||
      (filter === "good" && status === "good") ||
      (filter === "expired" && status === "expired") ||
      (filter === "expiring" && status === "expiring");
    return matchesSearch && matchesCategory && matchesStatus;
  });

  $("inventoryBody").innerHTML = filtered.map(item => {
    const status = getStatus(item);
    const emoji = categoryEmoji[item.category] || "📦";
    return `<tr>
      <td><div class="item-cell"><span class="item-emoji">${emoji}</span><div><div class="item-name">${escapeHTML(item.name)}</div><div class="item-category">${escapeHTML(item.category)}</div></div></div></td>
      <td><span class="qty">${Number(item.quantity)} ${escapeHTML(item.unit)}</span></td>
      <td><span class="expiry">${formatDate(item.expiryDate)}</span></td>
      <td><span class="status ${status.key}">${status.label}</span></td>
      <td><div class="row-actions">
        <button class="icon-btn" type="button" title="Add to shopping list" aria-label="Add ${escapeHTML(item.name)} to shopping list" data-action="shop" data-id="${item.id}">＋</button>
        <button class="icon-btn" type="button" title="Edit item" aria-label="Edit ${escapeHTML(item.name)}" data-action="edit" data-id="${item.id}">✎</button>
        <button class="icon-btn delete" type="button" title="Delete item" aria-label="Delete ${escapeHTML(item.name)}" data-action="delete" data-id="${item.id}">×</button>
      </div></td>
    </tr>`;
  }).join("");

  $("inventoryEmpty").hidden = filtered.length > 0;
  $("inventoryFoot").textContent = `Showing ${filtered.length} of ${inventory.length} items`;
}

function renderShoppingList() {
  const list = $("shoppingList");
  const active = shoppingItems.filter(item => !item.done);
  $("shoppingPill").textContent = active.length;
  $("shoppingCount").textContent = active.length;
  $("shoppingEmpty").hidden = shoppingItems.length > 0;

  list.innerHTML = shoppingItems.map(item => `
    <li class="shopping-item ${item.done ? "done" : ""}">
      <input type="checkbox" data-shopping-action="toggle" data-id="${item.id}" ${item.done ? "checked" : ""} aria-label="Mark ${escapeHTML(item.name)} complete">
      <span>${escapeHTML(item.name)}</span>
      <button class="remove-shopping" type="button" data-shopping-action="remove" data-id="${item.id}" aria-label="Remove ${escapeHTML(item.name)}">×</button>
    </li>
  `).join("");
}

function updateSummary() {
  const low = inventory.filter(item => getStatus(item).key === "low").length;
  const expired = inventory.filter(item => getStatus(item).key === "expired").length;
  const expiring = inventory.filter(item => getStatus(item).key === "expiring").length;
  $("totalItems").textContent = inventory.length;
  $("lowStockCount").textContent = low;
  $("expiringCount").textContent = expired + expiring;

  const needsAttention = low + expired + expiring;
  $("alertStrip").hidden = needsAttention === 0;
  if (needsAttention > 0) {
    const messages = [];
    if (low) messages.push(`${low} low-stock`);
    if (expired) messages.push(`${expired} expired`);
    if (expiring) messages.push(`${expiring} expiring within 7 days`);
    $("alertText").textContent = messages.join(" · ") + ". Check these items before your next shopping trip.";
  }
}

function renderAll() {
  renderInventory();
  renderShoppingList();
  updateSummary();
}

function exportCSV() {
  if (!inventory.length) {
    alert("Your inventory is empty. Add items before exporting.");
    return;
  }
  const rows = [
    ["Item", "Category", "Quantity", "Unit", "Low stock threshold", "Expiry date", "Status"],
    ...inventory.map(item => [
      item.name, item.category, item.quantity, item.unit,
      item.threshold, item.expiryDate || "", getStatus(item).label
    ])
  ];
  const csv = rows.map(row => row.map(value =>
    `"${String(value).replace(/"/g, '""')}"`
  ).join(",")).join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "homestock-inventory.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

$("itemForm").addEventListener("submit", saveInventoryItem);
$("addItemBtn").addEventListener("click", openAddDialog);
$("emptyAddBtn").addEventListener("click", openAddDialog);
$("closeDialogBtn").addEventListener("click", () => $("itemDialog").close());
$("cancelDialogBtn").addEventListener("click", () => $("itemDialog").close());
$("exportBtn").addEventListener("click", exportCSV);

$("inventoryBody").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = button.dataset.id;
  if (button.dataset.action === "edit") openEditDialog(id);
  if (button.dataset.action === "delete") deleteInventoryItem(id);
  if (button.dataset.action === "shop") addLowStockToShoppingList(id);
});

["searchInput", "categoryFilter", "statusFilter"].forEach(id => {
  $(id).addEventListener(id === "searchInput" ? "input" : "change", renderInventory);
});

$("shoppingForm").addEventListener("submit", event => {
  event.preventDefault();
  addToShoppingList($("shoppingInput").value);
  $("shoppingInput").value = "";
  $("shoppingInput").focus();
});

$("shoppingList").addEventListener("change", event => {
  if (event.target.matches('input[data-shopping-action="toggle"]')) {
    const item = shoppingItems.find(entry => entry.id === event.target.dataset.id);
    if (item) item.done = event.target.checked;
    saveData();
    renderShoppingList();
    updateSummary();
  }
});

$("shoppingList").addEventListener("click", event => {
  const button = event.target.closest('button[data-shopping-action="remove"]');
  if (!button) return;
  shoppingItems = shoppingItems.filter(item => item.id !== button.dataset.id);
  saveData();
  renderShoppingList();
  updateSummary();
});

$("clearCompletedBtn").addEventListener("click", () => {
  shoppingItems = shoppingItems.filter(item => !item.done);
  saveData();
  renderShoppingList();
  updateSummary();
});

$("clearShoppingBtn").addEventListener("click", () => {
  if (!shoppingItems.length || !confirm("Clear your entire shopping list?")) return;
  shoppingItems = [];
  saveData();
  renderShoppingList();
  updateSummary();
});

$("viewAlertsBtn").addEventListener("click", () => {
  $("statusFilter").value = "all";
  $("searchInput").value = "";
  $("categoryFilter").value = "all";
  renderInventory();
  $("inventoryBody").scrollIntoView({ behavior: "smooth", block: "center" });
});

$("todayLabel").textContent = today.toLocaleDateString("en-IN", {
  weekday: "short", day: "numeric", month: "short", year: "numeric"
});

renderAll();
