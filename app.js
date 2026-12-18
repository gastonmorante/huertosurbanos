import {
  WHATSAPP_PHONE,
  BUSINESS,
  COLLECTIONS,
  CATALOG_ITEMS,
  CALCULATOR_OPTIONS,
} from './data.js';

const STORAGE_KEY = 'w_daniel_vivero_cart_v1';
const ITEM_BY_ID = new Map(CATALOG_ITEMS.map((item) => [item.id, item]));

const state = {
  category: 'Todos',
  query: '',
  sort: 'featured',
  activeModalId: null,
  modalQty: 1,
  calc: {
    mode: 'pasto',
    optionId: CALCULATOR_OPTIONS.pasto.options[0].id,
    length: 5,
    width: 4,
    depth: 3,
  },
  cart: loadCart(),
};

// DOM references
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const sortSelect = document.getElementById('sortSelect');
const categoryTabsEl = document.getElementById('categoryTabs');
const catalogHeadingEl = document.getElementById('catalogHeading');
const resultsCountEl = document.getElementById('resultsCount');
const catalogGridEl = document.getElementById('catalogGrid');
const emptyStateEl = document.getElementById('emptyState');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');

const calcModesEl = document.getElementById('calcModes');
const calcVariantListEl = document.getElementById('calcVariantList');
const calcInputsGridEl = document.getElementById('calcInputsGrid');
const calcDepthFieldEl = document.getElementById('calcDepthField');
const calcLengthEl = document.getElementById('calcLength');
const calcWidthEl = document.getElementById('calcWidth');
const calcDepthEl = document.getElementById('calcDepth');
const calcModeNoteEl = document.getElementById('calcModeNote');
const calcAreaBadgeEl = document.getElementById('calcAreaBadge');
const calcUnitsOutputEl = document.getElementById('calcUnitsOutput');
const calcBreakdownOutputEl = document.getElementById('calcBreakdownOutput');
const calcPriceOutputEl = document.getElementById('calcPriceOutput');
const calcAddBtn = document.getElementById('calcAddBtn');

const productModal = document.getElementById('productModal');
const modalImg = document.getElementById('modalImg');
const modalCategory = document.getElementById('modalCategory');
const modalTitle = document.getElementById('modalTitle');
const modalPrice = document.getElementById('modalPrice');
const modalUnit = document.getElementById('modalUnit');
const modalBadges = document.getElementById('modalBadges');
const modalDesc = document.getElementById('modalDesc');
const modalQtyValue = document.getElementById('modalQtyValue');
const modalQtyDec = document.getElementById('modalQtyDec');
const modalQtyInc = document.getElementById('modalQtyInc');
const modalAddBtn = document.getElementById('modalAddBtn');
const closeModalBtn = document.getElementById('closeModalBtn');

const openCartBtn = document.getElementById('openCartBtn');
const cartCountBadge = document.getElementById('cartCountBadge');
const cartDrawer = document.getElementById('cartDrawer');
const closeDrawerBtn = document.getElementById('closeDrawerBtn');
const cartItemsContainer = document.getElementById('cartItemsContainer');
const cartSubtotalEl = document.getElementById('cartSubtotal');
const cartQuoteNoticeEl = document.getElementById('cartQuoteNotice');
const clearCartBtn = document.getElementById('clearCartBtn');
const whatsappOrderBtn = document.getElementById('whatsappOrderBtn');
const footerWhatsappLink = document.getElementById('footerWhatsappLink');
const toastEl = document.getElementById('toast');

let toastTimer = null;

// ============================================================================
// Utilities
// ============================================================================

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function formatMXN(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'Cotizar';
  }
  const num = Number(amount);
  const hasCents = Math.round(num * 100) % 100 !== 0;
  return (
    '$' +
    num.toLocaleString('es-MX', {
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: hasCents ? 2 : 0,
    })
  );
}

function formatArea(area) {
  const rounded = Math.round(area * 100) / 100;
  return Number.isInteger(rounded) ? `${rounded} m²` : `${rounded.toFixed(1)} m²`;
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2600);
}

// ============================================================================
// Persistence
// ============================================================================

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => {
        const product = ITEM_BY_ID.get(entry.id);
        if (!product) return null;
        const qty = Math.max(1, Math.floor(Number(entry.qty) || 1));
        return {
          id: product.id,
          qty,
          calcNote: typeof entry.calcNote === 'string' ? entry.calcNote : '',
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

// ============================================================================
// Category Tabs & Catalog Rendering
// ============================================================================

function getCollectionCounts() {
  const counts = new Map();
  for (const col of COLLECTIONS) counts.set(col, 0);
  for (const item of CATALOG_ITEMS) {
    counts.set(item.collection, (counts.get(item.collection) || 0) + 1);
  }
  return counts;
}

function renderCategoryTabs() {
  const counts = getCollectionCounts();
  const tabs = [
    { name: 'Todos', count: CATALOG_ITEMS.length },
    ...COLLECTIONS.map((col) => ({ name: col, count: counts.get(col) || 0 })),
  ];

  categoryTabsEl.innerHTML = tabs
    .map((tab) => {
      const active = state.category === tab.name;
      return `
        <button
          type="button"
          role="tab"
          data-category="${escapeHtml(tab.name)}"
          aria-selected="${active ? 'true' : 'false'}"
          class="category-tab ${active ? 'is-active' : ''}"
        >
          <span>${escapeHtml(tab.name)}</span>
          <span class="tab-count tabular">${tab.count}</span>
        </button>
      `;
    })
    .join('');
}

function getFilteredItems() {
  const q = normalizeText(state.query);
  let list = CATALOG_ITEMS.filter((item) => {
    const matchesCategory = state.category === 'Todos' || item.collection === state.category;
    if (!matchesCategory) return false;
    if (!q) return true;
    const haystack = normalizeText(
      `${item.title} ${item.collection} ${item.shortMeta} ${item.description} ${item.size} ${item.light}`
    );
    return haystack.includes(q);
  });

  if (state.sort === 'price-asc') {
    list = [...list].sort((a, b) => {
      if (a.price === null && b.price === null) return a.featuredRank - b.featuredRank;
      if (a.price === null) return 1;
      if (b.price === null) return -1;
      return a.price - b.price || a.featuredRank - b.featuredRank;
    });
  } else if (state.sort === 'price-desc') {
    list = [...list].sort((a, b) => {
      if (a.price === null && b.price === null) return a.featuredRank - b.featuredRank;
      if (a.price === null) return 1;
      if (b.price === null) return -1;
      return b.price - a.price || a.featuredRank - b.featuredRank;
    });
  } else if (state.sort === 'alpha-asc') {
    list = [...list].sort((a, b) =>
      a.title.localeCompare(b.title, 'es', { sensitivity: 'base' })
    );
  } else {
    list = [...list].sort((a, b) => a.featuredRank - b.featuredRank);
  }

  return list;
}

function renderCatalog() {
  const items = getFilteredItems();
  catalogHeadingEl.textContent =
    state.category === 'Todos' ? 'Catálogo Botánico' : state.category;

  resultsCountEl.textContent = `Mostrando ${items.length} de ${CATALOG_ITEMS.length} productos`;

  if (items.length === 0) {
    catalogGridEl.innerHTML = '';
    emptyStateEl.hidden = false;
    return;
  }

  emptyStateEl.hidden = true;
  catalogGridEl.innerHTML = items
    .map((item, idx) => {
      const priceLabel = item.quoteOnly || item.price === null ? 'Cotizar' : formatMXN(item.price);
      const isFreeShipping = /gratis/i.test(item.shipping);
      const loadingAttr = idx < 8 ? 'eager' : 'lazy';

      return `
        <article class="product-card" data-item-id="${escapeHtml(item.id)}">
          <button
            type="button"
            class="card-media-btn"
            data-open-modal="${escapeHtml(item.id)}"
            aria-label="Ver detalles de ${escapeHtml(item.title)}"
          >
            <img
              src="${escapeHtml(item.image)}"
              alt="${escapeHtml(item.title)}"
              loading="${loadingAttr}"
              decoding="async"
            >
            ${
              isFreeShipping
                ? `<span class="card-shipping-tag">${escapeHtml(item.shipping)}</span>`
                : ''
            }
          </button>

          <div class="card-body">
            <span class="card-category-pill">${escapeHtml(item.collection)}</span>
            <button
              type="button"
              class="card-title-btn"
              data-open-modal="${escapeHtml(item.id)}"
            >
              <h3 class="card-title">${escapeHtml(item.title)}</h3>
            </button>
            <p class="card-meta">${escapeHtml(item.shortMeta)}</p>

            <div class="card-footer">
              <div class="card-price-block">
                <span class="card-price tabular ${item.quoteOnly ? 'is-quote' : ''}">${escapeHtml(priceLabel)}</span>
                <span class="card-unit">${
                  item.quoteOnly ? 'Bajo cotización' : `por ${escapeHtml(item.unit)}`
                }</span>
              </div>
              <button
                type="button"
                class="card-add-btn"
                data-add-cart="${escapeHtml(item.id)}"
              >
                + Agregar
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

// ============================================================================
// Product Detail Modal
// ============================================================================

function openProductModal(id) {
  const item = ITEM_BY_ID.get(id);
  if (!item) return;

  state.activeModalId = id;
  state.modalQty = 1;
  modalQtyValue.textContent = '1';

  modalImg.src = item.image;
  modalImg.alt = item.title;
  modalCategory.textContent = item.collection;
  modalTitle.textContent = item.title;

  if (item.quoteOnly || item.price === null) {
    modalPrice.textContent = 'Cotizar';
    modalPrice.classList.add('is-quote');
    modalUnit.textContent = 'Precio según proyecto';
  } else {
    modalPrice.textContent = `${formatMXN(item.price)} MXN`;
    modalPrice.classList.remove('is-quote');
    modalUnit.textContent = `/ ${item.unit}`;
  }

  const badges = [
    { label: item.size, highlight: false },
    { label: item.light, highlight: false },
    { label: item.presentation, highlight: false },
    { label: item.shipping, highlight: /gratis/i.test(item.shipping) },
  ].filter((b) => Boolean(b.label));

  modalBadges.innerHTML = badges
    .map(
      (b) =>
        `<span class="spec-chip ${b.highlight ? 'is-highlight' : ''}">${escapeHtml(b.label)}</span>`
    )
    .join('');

  modalDesc.textContent = item.description;
  productModal.showModal();
}

// ============================================================================
// Interactive m² & Bags Calculator
// ============================================================================

function getActiveModeConfig() {
  return CALCULATOR_OPTIONS[state.calc.mode];
}

function getActiveCalcOption() {
  const modeCfg = getActiveModeConfig();
  return (
    modeCfg.options.find((opt) => opt.id === state.calc.optionId) || modeCfg.options[0]
  );
}

function computeCalculation() {
  const length = Math.max(0.5, Number(state.calc.length) || 0.5);
  const width = Math.max(0.5, Number(state.calc.width) || 0.5);
  const depth = Math.max(1, Number(state.calc.depth) || 3);
  const area = length * width;
  const opt = getActiveCalcOption();

  let qty = 1;
  let liters = null;
  let usesDepth = false;
  let breakdown = '';
  let calcNote = '';

  if (opt.formulaType === 'area') {
    qty = Math.max(1, Math.ceil(area));
    breakdown = `${opt.label} · ${formatMXN(opt.price)} MXN/${opt.unitLabel}`;
    calcNote = `Cálculo: ${length} × ${width} m (${formatArea(area)}) → ${qty} ${opt.unitLabel}`;
  } else if (opt.formulaType === 'coverage') {
    qty = Math.max(1, Math.ceil(area / opt.coverageM2));
    const unitWord = qty === 1 ? opt.unitSingular : opt.unitLabel;
    breakdown = `${opt.label} · ${formatMXN(opt.price)} MXN c/u (rinde ${opt.coverageM2} m²)`;
    calcNote = `Cálculo: ${length} × ${width} m (${formatArea(area)}) → ${qty} ${unitWord}`;
  } else if (opt.formulaType === 'volume') {
    usesDepth = true;
    liters = Math.round(area * depth * 10 * 10) / 10;
    qty = Math.max(1, Math.ceil(liters / opt.bagLiters));
    const unitWord = qty === 1 ? opt.unitSingular : opt.unitLabel;
    breakdown = `${liters.toLocaleString('es-MX')} L requeridos ÷ ${opt.bagLiters} L/costal · ${formatMXN(opt.price)} c/u`;
    calcNote = `Cálculo: ${length} × ${width} m (${formatArea(area)}) · capa ${depth} cm (${liters.toLocaleString('es-MX')} L)`;
  }

  const totalPrice = qty * opt.price;
  const unitDisplay = qty === 1 && opt.unitSingular ? opt.unitSingular : opt.unitLabel;

  return {
    length,
    width,
    depth,
    area,
    liters,
    usesDepth,
    qty,
    unitDisplay,
    totalPrice,
    opt,
    breakdown,
    calcNote,
  };
}

function renderCalculator() {
  const modeCfg = getActiveModeConfig();
  const activeOpt = getActiveCalcOption();

  // Mode buttons
  calcModesEl.querySelectorAll('.calc-mode-btn').forEach((btn) => {
    const active = btn.dataset.calcMode === state.calc.mode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  // Variant selector buttons
  calcVariantListEl.innerHTML = modeCfg.options
    .map((opt) => {
      const active = opt.id === activeOpt.id;
      return `
        <button
          type="button"
          data-calc-option="${escapeHtml(opt.id)}"
          class="calc-variant-btn ${active ? 'is-active' : ''}"
          aria-pressed="${active ? 'true' : 'false'}"
        >
          <span class="calc-variant-name">${escapeHtml(opt.label)}</span>
          <span class="calc-variant-meta">${escapeHtml(opt.summaryMeta)}</span>
        </button>
      `;
    })
    .join('');

  const result = computeCalculation();

  calcDepthFieldEl.hidden = !result.usesDepth;
  calcInputsGridEl.classList.toggle('has-depth', result.usesDepth);
  calcModeNoteEl.textContent = modeCfg.note;

  calcAreaBadgeEl.textContent = formatArea(result.area);
  calcUnitsOutputEl.textContent = `${result.qty} ${result.unitDisplay}`;
  calcBreakdownOutputEl.textContent = result.breakdown;
  calcPriceOutputEl.textContent = `${formatMXN(result.totalPrice)} MXN`;
}

// ============================================================================
// Cart & WhatsApp Order Message
// ============================================================================

function addToCart(id, qty = 1, calcNote = '') {
  const product = ITEM_BY_ID.get(id);
  if (!product) return;
  const addQty = Math.max(1, Math.floor(Number(qty) || 1));

  const existing = state.cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += addQty;
    if (calcNote) existing.calcNote = calcNote;
  } else {
    state.cart.push({ id, qty: addQty, calcNote });
  }

  saveCart();
  renderCart();
  showToast(`Agregado: ${addQty} × ${product.title}`);
}

function pluralizeUnit(unit, qty) {
  if (qty <= 1 || unit === 'm²') return unit;
  if (unit === 'costal') return 'costales';
  return unit.endsWith('s') ? unit : `${unit}s`;
}

function buildWhatsAppUrl(pricedSubtotal, quoteCount) {
  if (state.cart.length === 0) {
    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
      `Hola ${BUSINESS.name}, me gustaría recibir información sobre su catálogo.`
    )}`;
  }

  const lines = [
    `Hola *${BUSINESS.name}*, me gustaría solicitar/cotizar el siguiente pedido:`,
    '',
  ];

  state.cart.forEach((entry, index) => {
    const product = ITEM_BY_ID.get(entry.id);
    if (!product) return;
    const linePrice =
      product.quoteOnly || product.price === null
        ? 'Por cotizar'
        : `${formatMXN(product.price * entry.qty)} MXN`;
    lines.push(
      `${index + 1}. *${product.title}* — ${entry.qty} ${pluralizeUnit(
        product.unit,
        entry.qty
      )} (${linePrice})`
    );
    if (entry.calcNote) {
      lines.push(`   _${entry.calcNote}_`);
    }
  });

  lines.push('');
  if (pricedSubtotal > 0) {
    lines.push(`*Subtotal estimado:* ${formatMXN(pricedSubtotal)} MXN`);
  }
  if (quoteCount > 0) {
    lines.push(
      `*Servicios por cotizar:* ${quoteCount} concepto${quoteCount > 1 ? 's' : ''} adicional${quoteCount > 1 ? 'es' : ''}`
    );
  }
  lines.push('');
  lines.push('Colonia / dirección de entrega en Playa del Carmen: ');

  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function renderCart() {
  const totalQty = state.cart.reduce((sum, entry) => sum + entry.qty, 0);
  cartCountBadge.textContent = String(totalQty);

  if (state.cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <p><strong>Tu pedido está vacío.</strong></p>
        <p>Agrega plantas, macetas, sustratos o usa la calculadora m² para armar tu cotización por WhatsApp.</p>
      </div>
    `;
    cartSubtotalEl.textContent = '$0 MXN';
    cartQuoteNoticeEl.hidden = true;
    clearCartBtn.hidden = true;
    whatsappOrderBtn.setAttribute('aria-disabled', 'true');
    whatsappOrderBtn.href = buildWhatsAppUrl(0, 0);
    return;
  }

  let pricedSubtotal = 0;
  let quoteCount = 0;

  cartItemsContainer.innerHTML = state.cart
    .map((entry) => {
      const product = ITEM_BY_ID.get(entry.id);
      if (!product) return '';

      const isQuote = product.quoteOnly || product.price === null;
      if (isQuote) {
        quoteCount += 1;
      } else {
        pricedSubtotal += product.price * entry.qty;
      }

      const lineTotal = isQuote ? 'Cotizar' : `${formatMXN(product.price * entry.qty)} MXN`;

      return `
        <div class="cart-item" data-cart-id="${escapeHtml(product.id)}">
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" class="cart-item-img">
          <div class="cart-item-body">
            <div class="cart-item-top">
              <p class="cart-item-title">${escapeHtml(product.title)}</p>
              <button
                type="button"
                class="cart-remove-btn"
                data-remove-cart="${escapeHtml(product.id)}"
                aria-label="Eliminar ${escapeHtml(product.title)}"
              >
                Quitar
              </button>
            </div>
            ${
              entry.calcNote
                ? `<p class="cart-item-note">${escapeHtml(entry.calcNote)}</p>`
                : ''
            }
            <div class="cart-item-bottom">
              <div class="cart-qty">
                <button type="button" data-qty-dec="${escapeHtml(product.id)}" aria-label="Disminuir cantidad">−</button>
                <span class="tabular">${entry.qty}</span>
                <button type="button" data-qty-inc="${escapeHtml(product.id)}" aria-label="Aumentar cantidad">+</button>
              </div>
              <span class="cart-item-total tabular ${isQuote ? 'is-quote' : ''}">${escapeHtml(lineTotal)}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  if (pricedSubtotal > 0) {
    cartSubtotalEl.textContent = `${formatMXN(pricedSubtotal)} MXN`;
  } else {
    cartSubtotalEl.textContent = 'Por cotizar';
  }

  if (quoteCount > 0) {
    cartQuoteNoticeEl.hidden = false;
    cartQuoteNoticeEl.textContent = `Incluye ${quoteCount} servicio${
      quoteCount > 1 ? 's' : ''
    } marcado${quoteCount > 1 ? 's' : ''} como "Cotizar"; el monto final se confirma por WhatsApp.`;
  } else {
    cartQuoteNoticeEl.hidden = true;
  }

  clearCartBtn.hidden = false;
  whatsappOrderBtn.setAttribute('aria-disabled', 'false');
  whatsappOrderBtn.href = buildWhatsAppUrl(pricedSubtotal, quoteCount);
}

// ============================================================================
// Event Listeners
// ============================================================================

searchInput.addEventListener('input', () => {
  state.query = searchInput.value;
  clearSearchBtn.hidden = state.query.length === 0;
  renderCatalog();
});

clearSearchBtn.addEventListener('click', () => {
  state.query = '';
  searchInput.value = '';
  clearSearchBtn.hidden = true;
  renderCatalog();
  searchInput.focus();
});

sortSelect.addEventListener('change', () => {
  state.sort = sortSelect.value;
  renderCatalog();
});

categoryTabsEl.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-category]');
  if (!btn) return;
  state.category = btn.dataset.category;
  renderCategoryTabs();
  renderCatalog();
});

resetFiltersBtn.addEventListener('click', () => {
  state.category = 'Todos';
  state.query = '';
  state.sort = 'featured';
  searchInput.value = '';
  sortSelect.value = 'featured';
  clearSearchBtn.hidden = true;
  renderCategoryTabs();
  renderCatalog();
});

catalogGridEl.addEventListener('click', (event) => {
  const addBtn = event.target.closest('[data-add-cart]');
  if (addBtn) {
    addToCart(addBtn.dataset.addCart, 1);
    return;
  }
  const openBtn = event.target.closest('[data-open-modal]');
  if (openBtn) {
    openProductModal(openBtn.dataset.openModal);
  }
});

// Modal controls
closeModalBtn.addEventListener('click', () => productModal.close());

productModal.addEventListener('click', (event) => {
  if (event.target === productModal) productModal.close();
});

modalQtyDec.addEventListener('click', () => {
  state.modalQty = Math.max(1, state.modalQty - 1);
  modalQtyValue.textContent = String(state.modalQty);
});

modalQtyInc.addEventListener('click', () => {
  state.modalQty += 1;
  modalQtyValue.textContent = String(state.modalQty);
});

modalAddBtn.addEventListener('click', () => {
  if (!state.activeModalId) return;
  addToCart(state.activeModalId, state.modalQty);
  productModal.close();
  cartDrawer.showModal();
});

// Calculator controls
calcModesEl.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-calc-mode]');
  if (!btn) return;
  const mode = btn.dataset.calcMode;
  if (!CALCULATOR_OPTIONS[mode]) return;
  state.calc.mode = mode;
  state.calc.optionId = CALCULATOR_OPTIONS[mode].options[0].id;
  state.calc.depth = CALCULATOR_OPTIONS[mode].defaultDepth;
  calcDepthEl.value = String(state.calc.depth);
  renderCalculator();
});

calcVariantListEl.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-calc-option]');
  if (!btn) return;
  state.calc.optionId = btn.dataset.calcOption;
  renderCalculator();
});

[calcLengthEl, calcWidthEl, calcDepthEl].forEach((input) => {
  input.addEventListener('input', () => {
    state.calc.length = parseFloat(calcLengthEl.value) || 0.5;
    state.calc.width = parseFloat(calcWidthEl.value) || 0.5;
    state.calc.depth = parseFloat(calcDepthEl.value) || 1;
    renderCalculator();
  });
});

calcAddBtn.addEventListener('click', () => {
  const result = computeCalculation();
  addToCart(result.opt.id, result.qty, result.calcNote);
  cartDrawer.showModal();
});

// Cart drawer controls
openCartBtn.addEventListener('click', () => cartDrawer.showModal());
closeDrawerBtn.addEventListener('click', () => cartDrawer.close());

cartDrawer.addEventListener('click', (event) => {
  if (event.target === cartDrawer) cartDrawer.close();
});

cartItemsContainer.addEventListener('click', (event) => {
  const incBtn = event.target.closest('[data-qty-inc]');
  const decBtn = event.target.closest('[data-qty-dec]');
  const remBtn = event.target.closest('[data-remove-cart]');

  if (incBtn) {
    const entry = state.cart.find((c) => c.id === incBtn.dataset.qtyInc);
    if (entry) entry.qty += 1;
    saveCart();
    renderCart();
  } else if (decBtn) {
    const id = decBtn.dataset.qtyDec;
    const entry = state.cart.find((c) => c.id === id);
    if (entry) {
      entry.qty -= 1;
      if (entry.qty <= 0) {
        state.cart = state.cart.filter((c) => c.id !== id);
      }
    }
    saveCart();
    renderCart();
  } else if (remBtn) {
    const id = remBtn.dataset.removeCart;
    state.cart = state.cart.filter((c) => c.id !== id);
    saveCart();
    renderCart();
  }
});

clearCartBtn.addEventListener('click', () => {
  state.cart = [];
  saveCart();
  renderCart();
  showToast('Pedido vaciado');
});

// Initial bootstrap
footerWhatsappLink.href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
  `Hola ${BUSINESS.name}, tengo una consulta sobre su catálogo.`
)}`;
renderCategoryTabs();
renderCatalog();
renderCalculator();
renderCart();
