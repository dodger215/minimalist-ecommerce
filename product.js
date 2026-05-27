import './style.css';
import { cartStore } from './store.js';

lucide.createIcons();
cartStore.updateBadge();

const productContainer = document.getElementById('productContainer');
const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

let currentQuantity = 1;

async function loadProduct() {
  if (!productId) {
    productContainer.innerHTML = `<div class="text-center py-20 text-gray-500">Product not found. <a href="/products.html" class="underline">Go back to shop</a></div>`;
    return;
  }

  try {
    const res = await fetch(`https://dummyjson.com/products/${productId}`);
    if (!res.ok) throw new Error('Failed to fetch');
    const product = await res.json();

    document.title = `${product.title} - Scandi`;

    // Unique images
    const allImages = [...new Set([product.thumbnail, ...product.images])];
    let imagesHtml = allImages.map((img, idx) => `
      <div class="product-image-card">
        <img src="${img}" alt="${product.title} – view ${idx + 1}" loading="${idx === 0 ? 'eager' : 'lazy'}" />
      </div>
    `).join('');

    const productJson = JSON.stringify(product).replace(/'/g, "&#39;");
    const reviewCount = product.reviews?.length ?? Math.floor(Math.random() * 80) + 12;
    const discountOriginalPrice = product.discountPercentage > 0
      ? cartStore.formatPrice(product.price / (1 - product.discountPercentage / 100))
      : null;

    productContainer.innerHTML = `
      <!-- Breadcrumb -->
      <div class="flex items-center gap-2 text-sm text-gray-400 mb-10">
        <a href="/" class="hover:text-gray-900 transition-colors">Home</a>
        <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
        <a href="/products.html" class="hover:text-gray-900 transition-colors">Shop</a>
        <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
        <span class="capitalize text-gray-600">${product.category}</span>
      </div>

      <!-- Two-column layout via CSS class -->
      <div class="product-layout">

        <!-- LEFT: Image gallery -->
        <div class="product-images-col fade-in">
          ${imagesHtml}
        </div>

        <!-- RIGHT: Details panel -->
        <div class="product-details-col fade-in" style="animation-delay:0.12s">

          <!-- Brand + Rating row -->
          <div class="flex items-center justify-between mb-5">
            <span class="text-xs font-semibold uppercase tracking-widest text-gray-400 px-3 py-1 bg-gray-100 rounded-full">
              ${product.brand || product.category}
            </span>
            <div class="flex items-center gap-1.5 bg-amber-50 border border-amber-100 px-3 py-1 rounded-full">
              <i data-lucide="star" class="w-3.5 h-3.5 text-amber-400 fill-current"></i>
              <span class="text-sm font-semibold text-amber-700">${product.rating}</span>
              <span class="text-xs text-amber-500">(${reviewCount} reviews)</span>
            </div>
          </div>

          <!-- Title -->
          <h1 class="text-3xl lg:text-4xl font-semibold tracking-tight text-gray-900 mb-4 leading-tight">${product.title}</h1>

          <!-- Price row -->
          <div class="flex items-center gap-4 mb-6">
            <span class="text-3xl font-bold text-gray-900">${cartStore.formatPrice(product.price)}</span>
            ${discountOriginalPrice ? `<span class="text-lg text-gray-400 line-through">${discountOriginalPrice}</span>` : ''}
            ${product.discountPercentage > 0 ? `<span class="text-sm font-semibold text-green-700 bg-green-50 border border-green-100 px-2.5 py-1 rounded-full">−${Math.round(product.discountPercentage)}%</span>` : ''}
          </div>

          <!-- Stock badge -->
          <div class="mb-6">
            ${product.stock > 0
              ? `<span class="inline-flex items-center gap-1.5 text-green-700 bg-green-50 border border-green-100 px-3 py-1.5 rounded-full text-xs font-medium">
                  <span class="w-1.5 h-1.5 rounded-full bg-green-500 inline-block"></span>
                  In Stock &mdash; ${product.stock} available
                </span>`
              : `<span class="inline-flex items-center gap-1.5 text-red-600 bg-red-50 border border-red-100 px-3 py-1.5 rounded-full text-xs font-medium">
                  <span class="w-1.5 h-1.5 rounded-full bg-red-500 inline-block"></span>
                  Out of Stock
                </span>`}
          </div>

          <!-- Description -->
          <p class="text-base text-gray-500 leading-relaxed mb-8">${product.description}</p>

          <!-- Divider -->
          <hr class="border-gray-100 mb-8" />

          <!-- Quantity + Add to Cart -->
          <div class="mb-8">
            <div class="flex items-center justify-between mb-4">
              <span class="text-sm font-medium text-gray-700">Quantity</span>
              <div class="flex items-center bg-gray-50 border border-gray-200 rounded-full px-1">
                <button class="w-9 h-9 flex items-center justify-center text-gray-500 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors" onclick="window.updateLocalQty(-1)">
                  <i data-lucide="minus" class="w-4 h-4"></i>
                </button>
                <span id="qtyDisplay" class="w-10 text-center font-semibold text-gray-900 text-sm">1</span>
                <button class="w-9 h-9 flex items-center justify-center text-gray-500 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors" onclick="window.updateLocalQty(1)">
                  <i data-lucide="plus" class="w-4 h-4"></i>
                </button>
              </div>
            </div>

            <div class="flex gap-3">
              <button
                class="flex-grow btn-primary flex items-center justify-center gap-2"
                onclick='window.addCurrentToCart(${productJson})'
              >
                <i data-lucide="shopping-bag" class="w-5 h-5"></i>
                Add to Cart
              </button>
              <button class="w-14 h-14 flex-shrink-0 bg-gray-50 border border-gray-200 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:border-red-300 hover:bg-red-50 transition-all">
                <i data-lucide="heart" class="w-5 h-5"></i>
              </button>
            </div>
          </div>

          <!-- Info chips -->
          <div class="grid grid-cols-3 gap-3 mb-8">
            <div class="bg-gray-50 rounded-2xl p-3 text-center border border-gray-100">
              <i data-lucide="truck" class="w-5 h-5 mx-auto text-gray-400 mb-1.5"></i>
              <span class="text-[11px] font-medium text-gray-600 leading-tight block">Free Shipping</span>
            </div>
            <div class="bg-gray-50 rounded-2xl p-3 text-center border border-gray-100">
              <i data-lucide="refresh-cw" class="w-5 h-5 mx-auto text-gray-400 mb-1.5"></i>
              <span class="text-[11px] font-medium text-gray-600 leading-tight block">30-Day Returns</span>
            </div>
            <div class="bg-gray-50 rounded-2xl p-3 text-center border border-gray-100">
              <i data-lucide="shield-check" class="w-5 h-5 mx-auto text-gray-400 mb-1.5"></i>
              <span class="text-[11px] font-medium text-gray-600 leading-tight block">Warranty</span>
            </div>
          </div>

          <!-- Accordions -->
          <div class="border-t border-gray-100 divide-y divide-gray-100">

            <details class="group py-4" open>
              <summary class="flex justify-between items-center font-medium cursor-pointer text-gray-900 hover:text-gray-600 transition-colors select-none">
                <span class="text-sm">Product Details</span>
                <i data-lucide="chevron-down" class="w-4 h-4 text-gray-400 chevron"></i>
              </summary>
              <div class="text-sm mt-3 space-y-2.5 pb-1">
                ${product.sku ? `
                  <div class="flex justify-between py-1.5 border-b border-gray-50">
                    <span class="text-gray-400">SKU</span>
                    <span class="text-gray-700 font-medium">${product.sku}</span>
                  </div>` : ''}
                ${product.weight ? `
                  <div class="flex justify-between py-1.5 border-b border-gray-50">
                    <span class="text-gray-400">Weight</span>
                    <span class="text-gray-700 font-medium">${product.weight} oz</span>
                  </div>` : ''}
                ${product.dimensions ? `
                  <div class="flex justify-between py-1.5 border-b border-gray-50">
                    <span class="text-gray-400">Dimensions</span>
                    <span class="text-gray-700 font-medium">${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth} cm</span>
                  </div>` : ''}
                <div class="flex justify-between py-1.5">
                  <span class="text-gray-400">Category</span>
                  <span class="text-gray-700 font-medium capitalize">${product.category}</span>
                </div>
              </div>
            </details>

            <details class="group py-4">
              <summary class="flex justify-between items-center font-medium cursor-pointer text-gray-900 hover:text-gray-600 transition-colors select-none">
                <span class="text-sm">Shipping & Returns</span>
                <i data-lucide="chevron-down" class="w-4 h-4 text-gray-400 chevron"></i>
              </summary>
              <div class="text-sm mt-3 space-y-4 pb-1 text-gray-500">
                <div class="flex gap-3">
                  <i data-lucide="truck" class="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5"></i>
                  <div><strong class="text-gray-800 block mb-0.5">Shipping</strong>${product.shippingInformation || 'Ships within 2–3 business days.'}</div>
                </div>
                <div class="flex gap-3">
                  <i data-lucide="refresh-cw" class="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5"></i>
                  <div><strong class="text-gray-800 block mb-0.5">Returns</strong>${product.returnPolicy || '30 days return policy.'}</div>
                </div>
                <div class="flex gap-3">
                  <i data-lucide="shield-check" class="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5"></i>
                  <div><strong class="text-gray-800 block mb-0.5">Warranty</strong>${product.warrantyInformation || '1 Year Manufacturer Warranty.'}</div>
                </div>
              </div>
            </details>
          </div>

        </div>
      </div>
    `;

    lucide.createIcons();
  } catch (err) {
    console.error('Error fetching product:', err);
    productContainer.innerHTML = `<div class="text-center py-20 text-gray-500">Failed to load product. <a href="/products.html" class="underline">Go back</a></div>`;
  }
}

window.updateLocalQty = (change) => {
  const newQty = currentQuantity + change;
  if (newQty >= 1) {
    currentQuantity = newQty;
    document.getElementById('qtyDisplay').textContent = currentQuantity;
  }
};

window.addCurrentToCart = (product) => {
  cartStore.addToCart(product, currentQuantity);
  currentQuantity = 1;
  const qtyDisplay = document.getElementById('qtyDisplay');
  if (qtyDisplay) qtyDisplay.textContent = 1;
};

document.addEventListener('DOMContentLoaded', loadProduct);
