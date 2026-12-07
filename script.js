
"use strict";

// PRODUCTS
const products = [
  { id: "coast", name: "Coast Runner", category: "Everyday", price: 89, rating: "4.9", tag: "Bestseller", image: "photo-1542291026-7eec264c27ff" },
  { id: "court", name: "Court Classic", category: "Lifestyle", price: 110, rating: "4.8", tag: "Just in", image: "photo-1600185365483-26d7a4cc7519" },
  { id: "trail", name: "Trail Form", category: "Outdoor", price: 124, rating: "4.9", tag: "Ready to roam", image: "photo-1542291026-7eec264c27ff" },
  { id: "daily", name: "Daily Move", category: "Everyday", price: 96, rating: "4.7", tag: "Easy does it", image: "photo-1552346154-21d32810aba3" },
  { id: "studio", name: "Studio Low", category: "Lifestyle", price: 105, rating: "4.8", tag: "Staff pick", image: "photo-1495555961986-6d4c1ecb7be3" },
  { id: "pace", name: "Pace Runner", category: "Outdoor", price: 118, rating: "4.9", tag: "Lightweight", image: "photo-1460353581641-37baddab0fa2" }
];

const categories = ["All shoes", "Everyday", "Lifestyle", "Outdoor"];

const storageKeys = {
  cart: "stride-cart-v1",
  orders: "stride-orders-v1",
  reservations: "stride-reservations-v1"
};

const productGrid = document.getElementById("productGrid");
const modalOverlay = document.getElementById("modalOverlay");
const modalContent = document.getElementById("modalContent");
const adminOverlay = document.getElementById("adminOverlay");
const adminContent = document.getElementById("adminContent");

let cart = readStorage(storageKeys.cart, {});
let activeCategory = "All shoes";
let toastTimer;

// STORAGE
function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    showToast("Could not save your data.");
    return false;
  }
}

// HELPERS
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

// PRODUCT DISPLAY
function renderFilters() {
  document.getElementById("filters").innerHTML =
    categories.map(category => `
      <button
        type="button"
        class="filter-chip ${activeCategory === category ? "active" : ""}"
        data-category="${category}">
        ${category}
      </button>
    `).join("");
}

function renderProducts() {
  const visible = products.filter(product =>
    activeCategory === "All shoes" ||
    product.category === activeCategory
  );

  productGrid.innerHTML = visible.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img
          src="https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=900&q=80"
          alt="${product.name} sneakers"
          loading="lazy">

        <span class="product-tag">${product.tag}</span>
      </div>

      <div class="product-info">
        <div class="product-meta">
          <h3>${product.name}</h3>
          <span class="product-price">${money(product.price)}</span>
        </div>

        <p class="product-category">${product.category} · Sizes 6–13</p>

        <div class="product-bottom">
          <span class="rating">★ ${product.rating} / 5</span>
          <button
            class="add-button"
            type="button"
            data-add="${product.id}"
            aria-label="Add ${product.name} to bag">
            +
          </button>
        </div>
      </div>
    </article>
  `).join("");
}

function updateCartCount() {
  const total = Object.values(cart).reduce(
    (sum, quantity) => sum + Number(quantity || 0),
    0
  );

  document.getElementById("cartCount").textContent = total;
}

// CART
function cartItems() {
  return products
    .filter(product => Number(cart[product.id]) > 0)
    .map(product => ({
      ...product,
      quantity: Math.max(0, Math.floor(Number(cart[product.id]) || 0))
    }));
}

function cartTotal() {
  return cartItems().reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
}

// MODAL
function openModal(content) {
  modalContent.innerHTML = content;
  modalOverlay.classList.add("open");
  document.body.style.overflow = "hidden";

  const firstInput = modalContent.querySelector("input");

  if (firstInput) firstInput.focus();
}

function closeModal() {
  modalOverlay.classList.remove("open");

  if (!adminOverlay.classList.contains("open")) {
    document.body.style.overflow = "";
  }
}

function showSuccess(title, message) {
  modalContent.innerHTML = `
    <div class="success-state">
      <div class="success-icon">✓</div>
      <h2 id="modalTitle">${title}</h2>
      <p>${message}</p>
      <button class="button" type="button" data-close>
        Continue browsing
      </button>
    </div>
  `;
}

// CHECKOUT
function openCheckout() {
  if (cartItems().length === 0) {
    showToast("Your bag is looking a little empty.");
    return;
  }

  const summary = cartItems().map(item => `
    <div class="summary-line">
      <span>${escapeHTML(item.name)} × ${item.quantity}</span>
      <strong>${money(item.price * item.quantity)}</strong>
    </div>
  `).join("");

  openModal(`
    <button class="close-button" type="button" data-close>×</button>

    <span class="eyebrow">Your bag</span>
    <h2 id="modalTitle">Ready when you are.</h2>
    <p class="dialog-subtitle">Add your details to place this demo order.</p>

    <form id="checkoutForm">
      <div class="form-grid">
        <div class="field">
          <label for="orderName">Full name</label>
          <input id="orderName" name="name" required maxlength="80">
        </div>

        <div class="field">
          <label for="orderEmail">Email address</label>
          <input id="orderEmail" name="email" type="email" required maxlength="120">
        </div>

        <div class="field field-full">
          <label for="orderAddress">Delivery address</label>
          <input id="orderAddress" name="address" required maxlength="160">
        </div>

        <div class="field">
          <label for="orderSize">Shoe size</label>
          <select id="orderSize" name="size" required>
            <option value="">Choose a size</option>
            ${[6,7,8,9,10,11,12,13].map(size => `<option>${size}</option>`).join("")}
          </select>
        </div>
      </div>

      <div class="order-summary">
        ${summary}
        <div class="summary-line total">
          <span>Total</span>
          <strong>${money(cartTotal())}</strong>
        </div>
      </div>

      <button class="button button-lime" type="submit">
        Place demo order · ${money(cartTotal())}
      </button>

      <p class="notice">
        Demo project only — no payment is collected.
      </p>
    </form>
  `);
}

function saveOrder(formData) {
  const orders = readStorage(storageKeys.orders, []);

  const order = {
    id: "ST-" + Date.now().toString().slice(-7),
    name: formData.get("name").trim(),
    email: formData.get("email").trim(),
    address: formData.get("address").trim(),
    size: formData.get("size"),
    items: cartItems().map(item => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price
    })),
    total: cartTotal(),
    status: "New",
    createdAt: new Date().toISOString()
  };

  if (!saveStorage(storageKeys.orders, [order, ...orders])) return;

  cart = {};

  if (!saveStorage(storageKeys.cart, cart)) return;

  updateCartCount();

  showSuccess(
    "Order received!",
    `Thanks, ${escapeHTML(order.name)}. Your demo order ${escapeHTML(order.id)} is saved on this device.`
  );
}

// FITTING RESERVATION
function openBooking() {
  const today = new Date();
  const dateString = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10);

  openModal(`
    <button class="close-button" type="button" data-close>×</button>

    <span class="eyebrow">In-store appointment</span>
    <h2 id="modalTitle">Let's find your fit.</h2>
    <p class="dialog-subtitle">
      Choose a time for a complimentary 30-minute fitting.
    </p>

    <form id="bookingForm">
      <div class="form-grid">
        <div class="field">
          <label for="bookingName">Full name</label>
          <input id="bookingName" name="name" required maxlength="80">
        </div>

        <div class="field">
          <label for="bookingEmail">Email address</label>
          <input id="bookingEmail" name="email" type="email" required maxlength="120">
        </div>

        <div class="field">
          <label for="bookingDate">Preferred date</label>
          <input id="bookingDate" name="date" type="date" min="${dateString}" required>
        </div>

        <div class="field">
          <label for="bookingTime">Preferred time</label>
          <select id="bookingTime" name="time" required>
            <option value="">Choose a time</option>
            <option>10:00 AM</option>
            <option>11:30 AM</option>
            <option>1:00 PM</option>
            <option>2:30 PM</option>
            <option>4:00 PM</option>
          </select>
        </div>
      </div>

      <div style="height:18px"></div>

      <button class="button button-lime" type="submit">
        Request reservation
      </button>

      <p class="notice">
        Demo reservation only. No email will be sent.
      </p>
    </form>
  `);
}

function saveReservation(formData) {
  const reservations = readStorage(storageKeys.reservations, []);

  const booking = {
    id: "FIT-" + Date.now().toString().slice(-7),
    name: formData.get("name").trim(),
    email: formData.get("email").trim(),
    date: formData.get("date"),
    time: formData.get("time"),
    status: "Requested",
    createdAt: new Date().toISOString()
  };

  if (!saveStorage(storageKeys.reservations, [booking, ...reservations])) return;

  showSuccess(
    "You're on our list!",
    `Your fitting request for ${escapeHTML(booking.date)} at ${escapeHTML(booking.time)} is saved.`
  );
}

// ADMIN DASHBOARD
function openAdmin() {
  adminContent.innerHTML = `
    <button class="close-button" type="button" data-admin-close>×</button>

    <span class="eyebrow">Store tools · Demo</span>
    <h2 id="adminTitle">Admin sign in</h2>

    <p class="dialog-subtitle">
      Use the demo account to manage orders and fitting requests.
    </p>

    <form id="adminLoginForm">
      <div class="form-grid">
        <div class="field field-full">
          <label for="adminUsername">Username</label>
          <input id="adminUsername" name="username" required>
        </div>

        <div class="field field-full">
          <label for="adminPassword">Password</label>
          <input id="adminPassword" name="password" type="password" required>
        </div>
      </div>

      <p class="notice">
        Demo credentials: <strong>admin</strong> / <strong>shoe123</strong>
      </p>

      <button class="button" style="margin-top:16px" type="submit">
        Open dashboard
      </button>
    </form>
  `;

  adminOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function renderAdminDashboard() {
  const orders = readStorage(storageKeys.orders, []);
  const reservations = readStorage(storageKeys.reservations, []);

  const revenue = orders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  const orderRows = orders.length
    ? orders.map(order => `
      <tr>
        <td>${escapeHTML(order.id)}</td>
        <td>${escapeHTML(order.name)}</td>
        <td>${money(Number(order.total) || 0)}</td>
        <td>
          <select data-order-status="${escapeHTML(order.id)}">
            ${["New","Processing","Completed","Cancelled"].map(status =>
              `<option ${order.status === status ? "selected" : ""}>${status}</option>`
            ).join("")}
          </select>
        </td>
      </tr>
    `).join("")
    : `<tr><td colspan="4" class="empty-state">No orders yet.</td></tr>`;

  const reservationRows = reservations.length
    ? reservations.map(booking => `
      <tr>
        <td>${escapeHTML(booking.id)}</td>
        <td>${escapeHTML(booking.name)}</td>
        <td>${escapeHTML(booking.date)} · ${escapeHTML(booking.time)}</td>
        <td>
          <select data-reservation-status="${escapeHTML(booking.id)}">
            ${["Requested","Confirmed","Completed","Cancelled"].map(status =>
              `<option ${booking.status === status ? "selected" : ""}>${status}</option>`
            ).join("")}
          </select>
        </td>
      </tr>
    `).join("")
    : `<tr><td colspan="4" class="empty-state">No fitting requests yet.</td></tr>`;

  adminContent.innerHTML = `
    <div class="admin-top">
      <div>
        <span class="eyebrow">Stride store · Demo dashboard</span>
        <h2 id="adminTitle">Good to see you.</h2>
      </div>
      <button class="button" type="button" data-logout>Log out</button>
    </div>

    <p class="dialog-subtitle">
      Orders and fitting requests saved in this browser.
    </p>

    <div class="stats">
      <div class="stat-card">
        <span>Total orders</span>
        <strong>${orders.length}</strong>
      </div>
      <div class="stat-card">
        <span>Fitting requests</span>
        <strong>${reservations.length}</strong>
      </div>
      <div class="stat-card">
        <span>Demo sales</span>
        <strong>${money(revenue)}</strong>
      </div>
    </div>

    <h3 class="admin-heading">Online orders</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr>
        </thead>
        <tbody>${orderRows}</tbody>
      </table>
    </div>

    <h3 class="admin-heading">Fitting reservations</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Request</th><th>Customer</th><th>Date & time</th><th>Status</th></tr>
        </thead>
        <tbody>${reservationRows}</tbody>
      </table>
    </div>

    <p class="notice">
      Demo dashboard only. Data is saved in this browser.
    </p>
  `;
}

function closeAdmin() {
  adminOverlay.classList.remove("open");

  if (!modalOverlay.classList.contains("open")) {
    document.body.style.overflow = "";
  }
}

// INITIAL DISPLAY
document.getElementById("year").textContent = new Date().getFullYear();

renderFilters();
renderProducts();
updateCartCount();

// FILTER BUTTONS
document.getElementById("filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;

  renderFilters();
  renderProducts();
});

// ADD TO CART
productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  const product = products.find(item => item.id === button.dataset.add);
  if (!product) return;

  cart[product.id] = (Number(cart[product.id]) || 0) + 1;

  if (!saveStorage(storageKeys.cart, cart)) return;

  updateCartCount();
  showToast(`${product.name} added to your bag.`);
});

// NAVIGATION BUTTONS
document.getElementById("cartButton").addEventListener("click", openCheckout);
document.getElementById("bookingButton").addEventListener("click", openBooking);
document.getElementById("adminButton").addEventListener("click", openAdmin);

// MOBILE MENU
document.getElementById("menuButton").addEventListener("click", event => {
  const links = document.getElementById("navLinks");
  const expanded = links.classList.toggle("open");

  event.currentTarget.setAttribute("aria-expanded", String(expanded));
});

document.getElementById("navLinks").addEventListener("click", event => {
  if (event.target.closest("a")) {
    document.getElementById("navLinks").classList.remove("open");
    document.getElementById("menuButton").setAttribute("aria-expanded", "false");
  }
});

// MODAL CLOSE
modalOverlay.addEventListener("click", event => {
  if (
    event.target === modalOverlay ||
    event.target.closest("[data-close]")
  ) {
    closeModal();
  }
});

adminOverlay.addEventListener("click", event => {
  if (
    event.target === adminOverlay ||
    event.target.closest("[data-admin-close]")
  ) {
    closeAdmin();
  }
});

// CHECKOUT AND BOOKING FORMS
modalContent.addEventListener("submit", event => {
  event.preventDefault();

  if (!event.target.reportValidity()) return;

  const formData = new FormData(event.target);

  if (event.target.id === "checkoutForm") {
    saveOrder(formData);
  }

  if (event.target.id === "bookingForm") {
    saveReservation(formData);
  }
});

// ADMIN LOGIN
adminContent.addEventListener("submit", event => {
  if (event.target.id !== "adminLoginForm") return;

  event.preventDefault();

  const form = new FormData(event.target);

  if (
    form.get("username") === "admin" &&
    form.get("password") === "shoe123"
  ) {
    renderAdminDashboard();
  } else {
    showToast("Incorrect username or password.");

    document.getElementById("adminPassword").value = "";
    document.getElementById("adminPassword").focus();
  }
});

// ADMIN LOGOUT
adminContent.addEventListener("click", event => {
  if (event.target.closest("[data-logout]")) {
    openAdmin();
  }
});

// UPDATE ADMIN STATUS
adminContent.addEventListener("change", event => {
  const orderId = event.target.dataset.orderStatus;
  const reservationId = event.target.dataset.reservationStatus;

  if (!orderId && !reservationId) return;

  if (orderId) {
    const orders = readStorage(storageKeys.orders, []);
    const order = orders.find(item => item.id === orderId);

    if (order) {
      order.status = event.target.value;
      saveStorage(storageKeys.orders, orders);
    }
  }

  if (reservationId) {
    const reservations = readStorage(storageKeys.reservations, []);
    const booking = reservations.find(item => item.id === reservationId);

    if (booking) {
      booking.status = event.target.value;
      saveStorage(storageKeys.reservations, reservations);
    }
  }
});

// ESC KEY
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeModal();
    closeAdmin();
  }
});
