import './style.css';
import { cartStore } from './store.js';

// Init icons + cart badge
lucide.createIcons();
cartStore.updateBadge();

const API_BASE = 'https://dummyjson.com/products';

const productsGrid    = document.getElementById('productsGrid');
const filterCats      = document.getElementById('filterCategories');
const searchInput     = document.getElementById('searchInput');
const loadMoreBtn     = document.getElementById('loadMoreBtn');
const pageTitle       = document.getElementById('pageTitle');
const resultsCount    = document.getElementById('resultsCount');

let skip = 0;
const LIMIT = 12;
let currentCategory = new URLSearchParams(window.location.search).get('category') || '';
let currentSearch   = '';
let searchTimer     = null;

// ── Categories ──────────────────────────────────────────────
async function loadCategories() {
  try {
    const res  = await fetch(`${API_BASE}/categories`);
    const cats = await res.json();

    // Build buttons via DOM (avoids any innerHTML class-purge issues)
    filterCats.innerHTML = '';

    const makeBtn = (label, slug) => {
      const btn = document.createElement('button');
      btn.className = 'sidebar-cat-btn' + (slug === currentCategory ? ' active' : '');
      btn.textContent = label;
      btn.addEventListener('click', () => setCategory(slug));
      return btn;
    };

    filterCats.appendChild(makeBtn('All Products', ''));
    cats.forEach(cat => {
      const name = typeof cat === 'object' ? cat.name : cat;
      const slug = typeof cat === 'object' ? cat.slug : cat;
      filterCats.appendChild(makeBtn(name.replace(/-/g, ' '), slug));
    });
  } catch (e) {
    filterCats.innerHTML = '<p style="font-size:.8125rem;color:#ef4444">Failed to load categories</p>';
  }
}

// ── Set active category ──────────────────────────────────────
function setCategory(slug) {
  currentCategory = slug;
  currentSearch   = '';
  searchInput.value = '';

  // Update active state on buttons
  filterCats.querySelectorAll('.sidebar-cat-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent.trim().toLowerCase() === (slug || 'all products').toLowerCase() || (slug === '' && btn.textContent.trim() === 'All Products'));
  });

  const url = new URL(window.location);
  slug ? url.searchParams.set('category', slug) : url.searchParams.delete('category');
  window.history.pushState({}, '', url);

  loadProducts(true);
}

// ── Build API URL ────────────────────────────────────────────
function buildUrl() {
  if (currentSearch) {
    return `${API_BASE}/search?q=${encodeURIComponent(currentSearch)}&limit=${LIMIT}&skip=${skip}`;
  }
  if (currentCategory) {
    return `${API_BASE}/category/${currentCategory}?limit=${LIMIT}&skip=${skip}`;
  }
  return `${API_BASE}?limit=${LIMIT}&skip=${skip}`;
}

// ── Render one product card ──────────────────────────────────
function renderCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card fade-up';

  const productJson = JSON.stringify(product).replace(/'/g, "&#39;");

  card.innerHTML = `
    <div class="product-card-thumb">
      <a href="/product.html?id=${product.id}" style="position:absolute;inset:0;z-index:0"></a>
      <img
        src="${product.thumbnail}"
        alt="${product.title}"
        loading="lazy"
        style="pointer-events:none"
      />
      <div class="product-card-cta">
        <button onclick='event.stopPropagation();window.addToCart(${productJson})'>
          Add to Cart
        </button>
      </div>
    </div>
    <div class="product-card-body">
      <p class="product-card-cat">${product.category}</p>
      <a class="product-card-title" href="/product.html?id=${product.id}">${product.title}</a>
      <div class="product-card-footer">
        <span class="product-card-price">${cartStore.formatPrice(product.price)}</span>
        <span class="product-card-rating">
          <svg viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
          ${product.rating}
        </span>
      </div>
    </div>
  `;
  return card;
}

// ── Load / append products ───────────────────────────────────
async function loadProducts(reset = false) {
  if (reset) {
    skip = 0;
    productsGrid.innerHTML = `
      <div style="grid-column:1/-1;display:flex;justify-content:center;padding:5rem 0">
        <div class="loader"></div>
      </div>`;
    loadMoreBtn.style.display = 'none';
  }

  // Update page title
  if (currentSearch) {
    pageTitle.textContent = `"${currentSearch}"`;
  } else if (currentCategory) {
    pageTitle.textContent = currentCategory.replace(/-/g, ' ');
  } else {
    pageTitle.textContent = 'All Products';
  }

  try {
    const res  = await fetch(buildUrl());
    const data = await res.json();

    if (reset) productsGrid.innerHTML = '';

    const total = data.total ?? 0;
    resultsCount.textContent = `${skip + data.products.length} of ${total} products`;

    if (!data.products.length && reset) {
      productsGrid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:5rem 0;color:#6b7280">
          <p style="font-size:1.125rem;margin-bottom:.5rem">No products found</p>
          <p style="font-size:.875rem">Try a different search term or category</p>
        </div>`;
      return;
    }

    data.products.forEach(p => productsGrid.appendChild(renderCard(p)));
    lucide.createIcons();

    skip += LIMIT;
    loadMoreBtn.style.display = skip < total ? 'inline-flex' : 'none';
  } catch (e) {
    if (reset) {
      productsGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:5rem 0;color:#ef4444">Failed to load products.</div>`;
    }
  }
}

// ── Global functions ─────────────────────────────────────────
window.addToCart = (product) => cartStore.addToCart(product);

// ── Search handler ───────────────────────────────────────────
searchInput.addEventListener('input', e => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    currentSearch   = e.target.value.trim();
    currentCategory = '';
    // Clear active states on cat buttons
    filterCats.querySelectorAll('.sidebar-cat-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === 0 && !currentSearch);
    });
    const url = new URL(window.location);
    url.searchParams.delete('category');
    window.history.pushState({}, '', url);
    loadProducts(true);
  }, 450);
});

loadMoreBtn.addEventListener('click', () => loadProducts(false));

// ── Init ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  await loadCategories();
  loadProducts(true);
});
