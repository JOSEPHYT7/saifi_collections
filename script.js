/* ==========================================================================
   Saifi Collections — Premium E-commerce Prototype (No backend)
   Features:
   - Product rendering (featured + shop)
   - Category filtering
   - Quick view modal (with shoe size options)
   - Cart drawer (add/remove, quantity update, total price, counter badge)
   - Mobile hamburger menu
   - Scroll reveal animations + scroll progress bar
   - LocalStorage persistence (prototype-only)
   ========================================================================== */

/**
 * Data model notes (backend-ready mindset):
 * - In a real app, products would come from an API.
 * - Cart would likely be server-synced (or stored in session) with real checkout.
 */
const PRODUCTS = [
  // Watches
  {
    id: "w1",
    name: "Midnight Chrono",
    category: "watches",
    price: 2499,
    badge: "New",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1400&q=80",
    description:
      "A bold, premium dial with subtle gold accents. Built for clean fits—day or night.",
  },
  {
    id: "w2",
    name: "Golden Minimal",
    category: "watches",
    price: 1999,
    badge: "Best",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1400&q=80",
    description:
      "Minimal face, luxe look. Perfect for office-to-evening style transitions.",
  },
  {
    id: "w3",
    name: "Steel Classic",
    category: "watches",
    price: 1799,
    badge: "Hot",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=1400&q=80",
    description:
      "Clean steel build with a timeless finish. A trustworthy everyday statement piece.",
  },

  // Shoes
  {
    id: "s1",
    name: "Street Luxe Sneakers",
    category: "shoes",
    price: 2999,
    badge: "Drop",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1400&q=80",
    description:
      "Instagram-ready sneakers with premium comfort. Designed for all-day wear.",
    sizes: ["6", "7", "8", "9", "10"],
  },
  {
    id: "s2",
    name: "Mono Runner",
    category: "shoes",
    price: 2699,
    badge: "New",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1528701800489-20be3c7ea8c2?auto=format&fit=crop&w=1400&q=80",
    description:
      "Clean monochrome silhouette with a soft premium finish. Built for modern street style.",
    sizes: ["6", "7", "8", "9", "10"],
  },
  {
    id: "s3",
    name: "Urban White Low",
    category: "shoes",
    price: 2399,
    badge: "Best",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1528701800489-20be3c7ea8c2?auto=format&fit=crop&w=1400&q=80",
    description:
      "Crisp low-tops that lift every outfit. A clean premium look for reels and daily fits.",
    sizes: ["6", "7", "8", "9", "10"],
  },

  // Goggles (sunglasses)
  {
    id: "g1",
    name: "Noir Shades",
    category: "goggles",
    price: 1499,
    badge: "Best",
    featured: true,
    image:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1400&q=80",
    description:
      "Sharp frames with a premium dark finish. The instant-upgrade accessory.",
  },
  {
    id: "g2",
    name: "Gold Rim Aviators",
    category: "goggles",
    price: 1699,
    badge: "Hot",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1509695507497-903c140c43b0?auto=format&fit=crop&w=1400&q=80",
    description:
      "Classic aviators with gold rim details. Lux look without trying too hard.",
  },
  {
    id: "g3",
    name: "Studio Black Frames",
    category: "goggles",
    price: 1399,
    badge: "New",
    featured: false,
    image:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1400&q=80",
    description:
      "Minimal black frames for a clean premium profile shot. Fits every vibe.",
  },
];

// ---------------------------
// DOM helpers
// ---------------------------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function formatINR(amount) {
  // Prototype-friendly formatting (no Intl dependency issues across environments)
  return `₹${amount.toLocaleString("en-IN")}`;
}

function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// ---------------------------
// Local storage (prototype persistence)
// ---------------------------
const STORAGE_KEY = "saifi_cart_v1";

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function saveCart(cartItems) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
}

/**
 * Cart item shape:
 * {
 *   key: string (unique per product + variant),
 *   productId: string,
 *   qty: number,
 *   size?: string | null
 * }
 */
let cart = loadCart();

// ---------------------------
// Rendering
// ---------------------------
function productCardHTML(product) {
  const badge = product.badge ? `<div class="productCard__badge">${escapeHTML(product.badge)}</div>` : "";
  const shortDesc = product.description.length > 86 ? `${product.description.slice(0, 86)}…` : product.description;

  return `
    <article class="productCard" data-product-id="${escapeHTML(product.id)}">
      <div class="productCard__media">
        ${badge}
        <img class="productCard__img" src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy" />
      </div>
      <div class="productCard__body">
        <div class="productCard__top">
          <div class="productCard__name">${escapeHTML(product.name)}</div>
          <div class="productCard__price">${formatINR(product.price)}</div>
        </div>
        <p class="productCard__desc">${escapeHTML(shortDesc)}</p>
        <div class="productCard__actions">
          <button class="btn btn--primary btn--small" type="button" data-action="add-to-cart" data-product-id="${escapeHTML(
            product.id
          )}">
            Add to Cart
            <span class="btn__shine" aria-hidden="true"></span>
          </button>
          <button class="btn btn--ghost btn--small" type="button" data-action="quick-view" data-product-id="${escapeHTML(
            product.id
          )}">
            Quick View
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderFeatured() {
  const grid = $("#featuredGrid");
  if (!grid) return;
  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 6);
  grid.innerHTML = featured.map(productCardHTML).join("");
}

let activeFilter = "all";
function renderShop() {
  const grid = $("#shopGrid");
  if (!grid) return;

  const items =
    activeFilter === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === activeFilter);

  grid.innerHTML = items.map(productCardHTML).join("");
}

function setActiveFilter(nextFilter) {
  activeFilter = nextFilter;
  $$(".filterPill").forEach((btn) => {
    const isActive = btn.dataset.filter === nextFilter;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-selected", isActive ? "true" : "false");
  });
  renderShop();
}

// ---------------------------
// Modal (Quick View)
// ---------------------------
const modal = $("#quickViewModal");
const overlay = $("#overlay");
const cartDrawer = $("#cartDrawer");

let modalProductId = null;
let modalSelectedSize = null;

let overlayHideTimer = null;
function openOverlay() {
  if (!overlay) return;
  window.clearTimeout(overlayHideTimer);
  overlay.hidden = false;
  // Next paint to allow transition
  requestAnimationFrame(() => overlay.classList.add("is-open"));
}

function closeOverlayIfNothingOpen() {
  const isDrawerOpen = cartDrawer?.classList.contains("is-open");
  const isModalOpen = modal?.classList.contains("is-open");
  if (isDrawerOpen || isModalOpen) return;

  if (!overlay) return;
  overlay.classList.remove("is-open");
  window.clearTimeout(overlayHideTimer);
  overlayHideTimer = window.setTimeout(() => {
    overlay.hidden = true;
  }, 190);
}

function openModal(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product || !modal) return;

  // If cart is open, close it (single overlay focus)
  closeCart();

  modalProductId = productId;
  modalSelectedSize = null;

  $("#modalTitle").textContent = product.name;
  $("#modalPrice").textContent = formatINR(product.price);
  $("#modalDesc").textContent = product.description;

  const modalImg = $("#modalImage");
  modalImg.src = product.image;
  modalImg.alt = product.name;

  const sizeBlock = $("#sizeBlock");
  const sizeOptions = $("#sizeOptions");
  if (product.category === "shoes" && Array.isArray(product.sizes)) {
    sizeBlock.hidden = false;
    sizeOptions.innerHTML = product.sizes
      .map(
        (s) =>
          `<button class="sizePill" type="button" data-size="${escapeHTML(s)}" aria-label="Select size ${escapeHTML(s)}">${escapeHTML(
            s
          )}</button>`
      )
      .join("");
  } else {
    sizeBlock.hidden = true;
    sizeOptions.innerHTML = "";
  }

  openOverlay();
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  modalProductId = null;
  modalSelectedSize = null;
  closeOverlayIfNothingOpen();
}

// ---------------------------
// Cart logic
// ---------------------------
function getProductById(id) {
  return PRODUCTS.find((p) => p.id === id) || null;
}

function makeCartKey(product, size) {
  // Variant logic (backend-ready):
  // - Shoes: size is part of key
  // - Other categories: no variant, key is just product id
  if (product.category === "shoes") {
    return `${product.id}::size:${size || "na"}`;
  }
  return product.id;
}

function addToCart(productId, options = {}) {
  const product = getProductById(productId);
  if (!product) return;

  let size = options.size ?? null;
  if (product.category === "shoes") {
    // Prototype rule: prefer forcing a size when adding from modal.
    // If no size was provided, we still allow adding (size becomes "na"),
    // but we notify for better UX.
    if (!size) {
      size = "na";
      toast("Tip: choose a size in Quick View for shoes.");
    }
  }

  const key = makeCartKey(product, size);
  const existing = cart.find((c) => c.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      key,
      productId: product.id,
      qty: 1,
      size: product.category === "shoes" ? size : null,
    });
  }

  saveCart(cart);
  renderCart();
  pulseCartBadge();
}

function removeCartItem(key) {
  cart = cart.filter((c) => c.key !== key);
  saveCart(cart);
  renderCart();
}

function setQty(key, nextQty) {
  const item = cart.find((c) => c.key === key);
  if (!item) return;

  item.qty = Math.max(1, Number(nextQty) || 1);
  saveCart(cart);
  renderCart();
}

function cartTotals() {
  let count = 0;
  let total = 0;
  for (const item of cart) {
    const product = getProductById(item.productId);
    if (!product) continue;
    count += item.qty;
    total += product.price * item.qty;
  }
  return { count, total };
}

function renderCart() {
  const itemsRoot = $("#cartItems");
  const countBadge = $("#cartCountBadge");
  const totalEl = $("#cartTotal");
  const cartSub = $("#cartSub");

  const { count, total } = cartTotals();

  if (countBadge) countBadge.textContent = String(count);
  if (totalEl) totalEl.textContent = formatINR(total);
  if (cartSub) cartSub.textContent = `${count} item${count === 1 ? "" : "s"}`;

  if (!itemsRoot) return;

  if (cart.length === 0) {
    itemsRoot.innerHTML = `
      <div class="glassCard" style="padding:16px;border-radius:20px;">
        <div style="font-weight:950;letter-spacing:.2px;">Cart is empty</div>
        <div style="color:rgba(245,247,255,.68);margin-top:6px;line-height:1.6;">
          Add a few premium picks to see totals, quantities, and checkout behavior.
        </div>
      </div>
    `;
    return;
  }

  itemsRoot.innerHTML = cart
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) return "";
      const meta =
        product.category === "shoes"
          ? `Size: ${escapeHTML(item.size || "na")} • ${escapeHTML(product.category)}`
          : escapeHTML(product.category);
      return `
        <div class="cartItem" data-key="${escapeHTML(item.key)}">
          <img class="cartItem__img" src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy" />
          <div>
            <div class="cartItem__name">${escapeHTML(product.name)}</div>
            <div class="cartItem__meta">${meta}</div>
            <div class="cartItem__row">
              <div class="qty" aria-label="Quantity controls">
                <button class="qty__btn" type="button" data-action="qty-dec" data-key="${escapeHTML(item.key)}" aria-label="Decrease quantity">−</button>
                <div class="qty__value" aria-label="Quantity">${escapeHTML(String(item.qty))}</div>
                <button class="qty__btn" type="button" data-action="qty-inc" data-key="${escapeHTML(item.key)}" aria-label="Increase quantity">+</button>
              </div>
              <div style="display:grid;justify-items:end;gap:8px;">
                <div style="font-weight:950;color:rgba(215,180,106,.98);">${formatINR(product.price * item.qty)}</div>
                <button class="removeBtn" type="button" data-action="remove-item" data-key="${escapeHTML(item.key)}">Remove</button>
              </div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

// ---------------------------
// Drawer open/close
// ---------------------------
function openCart() {
  if (!cartDrawer) return;
  closeModal();
  openOverlay();
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  if (!cartDrawer) return;
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  closeOverlayIfNothingOpen();
}

// ---------------------------
// Toast (tiny feedback, no library)
// ---------------------------
let toastTimer = null;
function toast(message) {
  let el = $("#toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.style.position = "fixed";
    el.style.left = "50%";
    el.style.bottom = "18px";
    el.style.transform = "translateX(-50%) translateY(12px)";
    el.style.opacity = "0";
    el.style.zIndex = "120";
    el.style.padding = "12px 14px";
    el.style.borderRadius = "16px";
    el.style.border = "1px solid rgba(255,255,255,0.12)";
    el.style.background = "rgba(12,14,20,0.92)";
    el.style.backdropFilter = "blur(14px)";
    el.style.boxShadow = "0 18px 40px rgba(0,0,0,0.45)";
    el.style.color = "rgba(245,247,255,0.92)";
    el.style.fontWeight = "800";
    el.style.letterSpacing = "0.2px";
    document.body.appendChild(el);
  }

  el.textContent = message;
  window.clearTimeout(toastTimer);
  requestAnimationFrame(() => {
    el.style.opacity = "1";
    el.style.transform = "translateX(-50%) translateY(0px)";
    el.style.transition = "opacity 180ms ease, transform 180ms ease";
  });
  toastTimer = window.setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateX(-50%) translateY(12px)";
  }, 1900);
}

function pulseCartBadge() {
  const badge = $("#cartCountBadge");
  if (!badge) return;
  badge.animate(
    [
      { transform: "scale(1)", filter: "brightness(1)" },
      { transform: "scale(1.18)", filter: "brightness(1.08)" },
      { transform: "scale(1)", filter: "brightness(1)" },
    ],
    { duration: 380, easing: "cubic-bezier(.2,.9,.2,1)" }
  );
}

// ---------------------------
// Scroll animations
// ---------------------------
function initScrollReveal() {
  const revealEls = $$(".reveal");
  if (!("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("in-view"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("in-view");
      });
    },
    { threshold: 0.14 }
  );

  revealEls.forEach((el) => io.observe(el));
}

function initScrollProgress() {
  const bar = $("#scrollProgressBar");
  if (!bar) return;

  function update() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const progress = max > 0 ? (window.scrollY / max) * 100 : 0;
    bar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  }

  window.addEventListener("scroll", update, { passive: true });
  update();
}

// ---------------------------
// Events
// ---------------------------
function initEvents() {
  // Year in footer
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Mobile nav
  const navToggle = $("#navToggle");
  const navLinks = $("#navLinks");

  function closeNav() {
    navLinks?.classList.remove("is-open");
    navToggle?.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  }

  navToggle?.addEventListener("click", () => {
    const next = !navLinks.classList.contains("is-open");
    navLinks.classList.toggle("is-open", next);
    navToggle.classList.toggle("is-open", next);
    navToggle.setAttribute("aria-expanded", next ? "true" : "false");
  });

  $$(".nav__link").forEach((a) => {
    a.addEventListener("click", () => closeNav());
  });

  // Filter pills
  $$(".filterPill").forEach((btn) => {
    btn.addEventListener("click", () => {
      setActiveFilter(btn.dataset.filter || "all");
    });
  });

  // Category cards set filter and go to shop
  $$(".categoryCard").forEach((card) => {
    card.addEventListener("click", (e) => {
      const filter = card.dataset.filter;
      if (filter) {
        // Set filter before navigation smooth scroll completes
        setActiveFilter(filter);
        // Ensure pills reflect selection even if shop isn't rendered yet
        window.setTimeout(() => {
          $("#shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 10);
      }
      // Keep anchor behavior
      e.preventDefault();
    });
  });

  // Open/close cart
  $("#openCartBtn")?.addEventListener("click", openCart);
  $("#closeCartBtn")?.addEventListener("click", closeCart);

  // Overlay click closes whichever is open
  overlay?.addEventListener("click", () => {
    closeCart();
    closeModal();
  });

  // Shop / Featured grids delegation
  document.body.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;

    const actionEl = t.closest("[data-action]");
    if (!actionEl) return;
    const action = actionEl.getAttribute("data-action");
    const productId = actionEl.getAttribute("data-product-id");
    const key = actionEl.getAttribute("data-key");

    if (action === "add-to-cart" && productId) {
      addToCart(productId);
      toast("Added to cart.");
      openCart();
    }

    if (action === "quick-view" && productId) {
      openModal(productId);
    }

    if (action === "remove-item" && key) {
      removeCartItem(key);
      toast("Removed from cart.");
    }

    if (action === "qty-inc" && key) {
      const item = cart.find((c) => c.key === key);
      if (item) setQty(key, item.qty + 1);
    }

    if (action === "qty-dec" && key) {
      const item = cart.find((c) => c.key === key);
      if (item) setQty(key, item.qty - 1);
    }
  });

  // Modal: size selection
  $("#sizeOptions")?.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const btn = t.closest(".sizePill");
    if (!btn) return;
    modalSelectedSize = btn.dataset.size || null;
    $$(".sizePill", $("#sizeOptions")).forEach((b) => b.classList.toggle("is-selected", b === btn));
  });

  $("#closeModalBtn")?.addEventListener("click", closeModal);
  $("#modalShopBtn")?.addEventListener("click", closeModal);

  $("#modalAddBtn")?.addEventListener("click", () => {
    if (!modalProductId) return;
    const product = getProductById(modalProductId);
    if (!product) return;

    if (product.category === "shoes" && (!modalSelectedSize || modalSelectedSize === "na")) {
      toast("Please select a size.");
      // Small shake animation for feedback (Web Animations API)
      $(".modal__panel")?.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(0)" }],
        { duration: 240, easing: "ease-out" }
      );
      return;
    }

    addToCart(modalProductId, { size: modalSelectedSize });
    toast("Added to cart.");
    closeModal();
    openCart();
  });

  // Checkout (dummy)
  $("#checkoutBtn")?.addEventListener("click", () => {
    const { total, count } = cartTotals();
    if (count === 0) {
      toast("Your cart is empty.");
      return;
    }
    alert(`Prototype checkout\n\nItems: ${count}\nTotal: ${formatINR(total)}\n\nNext step: integrate payment + backend order creation.`);
  });

  // ESC closes open UI
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeNav();
    closeCart();
    closeModal();
  });
}

// ---------------------------
// Boot
// ---------------------------
function init() {
  renderFeatured();
  renderShop();
  renderCart();
  initScrollReveal();
  initScrollProgress();
  initEvents();
}

document.addEventListener("DOMContentLoaded", init);

