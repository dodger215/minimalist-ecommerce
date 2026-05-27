import './style.css';
import { cartStore } from './store.js';

lucide.createIcons();
cartStore.updateBadge();

const cartItemsContainer = document.getElementById('cartItemsContainer');
const subtotalDisplay = document.getElementById('subtotalDisplay');
const taxDisplay = document.getElementById('taxDisplay');
const totalDisplay = document.getElementById('totalDisplay');

function renderCart() {
  const cart = cartStore.getCart();
  
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="text-center py-12">
        <i data-lucide="shopping-bag" class="w-12 h-12 text-gray-300 mx-auto mb-4"></i>
        <h3 class="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
        <p class="text-gray-500 mb-6">Looks like you haven't added anything yet.</p>
        <a href="/products.html" class="btn-primary inline-block">Start Shopping</a>
      </div>
    `;
    lucide.createIcons();
    updateSummary(0);
    return;
  }
  
  cartItemsContainer.innerHTML = '';
  let subtotal = 0;
  
  cart.forEach(item => {
    subtotal += item.price * item.quantity;
    
    const el = document.createElement('div');
    el.className = 'flex items-center gap-6 py-6 border-b border-gray-100 last:border-0';
    el.innerHTML = `
      <div class="w-24 h-24 bg-gray-50 rounded-2xl p-2 flex-shrink-0">
        <img src="${item.thumbnail}" alt="${item.title}" class="w-full h-full object-contain mix-blend-multiply" />
      </div>
      <div class="flex-grow">
        <a href="/product.html?id=${item.id}" class="hover:underline"><h3 class="font-medium text-gray-900">${item.title}</h3></a>
        <p class="text-sm text-gray-500 mb-2">${cartStore.formatPrice(item.price)}</p>
        <div class="flex items-center gap-4">
          <div class="flex items-center bg-gray-50 rounded-full">
            <button class="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-900" onclick="window.updateQty(${item.id}, ${item.quantity - 1})">-</button>
            <span class="w-8 text-center text-sm font-medium">${item.quantity}</span>
            <button class="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-900" onclick="window.updateQty(${item.id}, ${item.quantity + 1})">+</button>
          </div>
          <button class="text-sm text-red-500 hover:text-red-700" onclick="window.removeItem(${item.id})">Remove</button>
        </div>
      </div>
      <div class="font-medium text-gray-900">
        ${cartStore.formatPrice(item.price * item.quantity)}
      </div>
    `;
    cartItemsContainer.appendChild(el);
  });
  
  updateSummary(subtotal);
}

function updateSummary(subtotal) {
  const tax = subtotal * 0.08; // dummy 8% tax
  const total = subtotal + tax;
  
  subtotalDisplay.textContent = cartStore.formatPrice(subtotal);
  taxDisplay.textContent = cartStore.formatPrice(tax);
  totalDisplay.textContent = cartStore.formatPrice(total);
}

// Global functions for inline handlers
window.updateQty = (id, newQty) => {
  if (newQty < 1) return;
  cartStore.updateQuantity(id, newQty);
  renderCart();
};

window.removeItem = (id) => {
  cartStore.removeFromCart(id);
  renderCart();
};

document.addEventListener('DOMContentLoaded', renderCart);
