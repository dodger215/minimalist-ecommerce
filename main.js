import './style.css';
import { cartStore } from './store.js';

// Initialize AOS
AOS.init({
  once: true,
  offset: 50,
});

// Initialize Lucide icons
lucide.createIcons();

// DOM Elements
const heroSlideshow = document.getElementById('heroSlideshow');
const categoriesContainer = document.getElementById('categoriesContainer');
const productsGrid = document.getElementById('productsGrid');
const loadMoreBtn = document.getElementById('loadMoreBtn');
let skip = 0;
const limit = 8;

// API Base URL
const API_BASE = 'https://dummyjson.com/products';

// Fetch Hero Slideshow (using furniture category)
async function initHeroSlideshow() {
  try {
    const res = await fetch(`${API_BASE}/category/furniture?limit=3`);
    const data = await res.json();
    
    if (data.products && data.products.length > 0) {
      let currentIndex = 0;
      
      const renderSlide = (index) => {
        const product = data.products[index];
        heroSlideshow.innerHTML = `
          <div class="absolute inset-0 w-full h-full animate-[fadeIn_0.5s_ease-in-out]">
            <img src="${product.thumbnail}" alt="${product.title}" class="w-full h-full object-cover mix-blend-multiply opacity-90 p-8" />
            <div class="absolute bottom-8 left-8 right-8 bg-white/90 backdrop-blur rounded-2xl p-6 shadow-soft flex items-center justify-between">
              <div>
                <a href="/product.html?id=${product.id}" class="hover:underline"><h3 class="font-medium text-lg text-gray-900">${product.title}</h3></a>
                <p class="text-gray-500">${cartStore.formatPrice(product.price)}</p>
              </div>
              <button class="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center hover:bg-gray-800 transition-colors" onclick='window.addToCart(${JSON.stringify(product).replace(/'/g, "&#39;")})'>
                <i data-lucide="plus" class="w-5 h-5"></i>
              </button>
            </div>
          </div>
        `;
        lucide.createIcons();
      };
      
      renderSlide(currentIndex);
      
      // Auto slideshow
      setInterval(() => {
        currentIndex = (currentIndex + 1) % data.products.length;
        renderSlide(currentIndex);
      }, 5000);
    }
  } catch (err) {
    console.error('Error fetching hero products:', err);
    heroSlideshow.innerHTML = `<div class="p-8 text-gray-500">Failed to load featured items.</div>`;
  }
}

// Fetch Categories with images
async function initCategories() {
  try {
    const res = await fetch(`${API_BASE}/categories`);
    let categories = await res.json();
    
    categoriesContainer.innerHTML = '';
    const displayCategories = categories.slice(0, 8);
    
    for (let index = 0; index < displayCategories.length; index++) {
      const cat = displayCategories[index];
      const catName = typeof cat === 'object' ? cat.name : cat;
      const catSlug = typeof cat === 'object' ? cat.slug : cat;
      
      // Fetch 1 product to get an image
      let imageUrl = '';
      try {
        const catRes = await fetch(`${API_BASE}/category/${catSlug}?limit=1&select=thumbnail`);
        const catData = await catRes.json();
        if (catData.products && catData.products.length > 0) {
          imageUrl = catData.products[0].thumbnail;
        }
      } catch (e) {
        console.error('Failed to get image for category', catSlug);
      }

      const el = document.createElement('a');
      el.href = `/products.html?category=${catSlug}`;
      el.className = `min-w-[160px] md:min-w-[200px] h-[240px] rounded-3xl bg-gray-50 p-6 flex flex-col justify-end relative overflow-hidden group transition-transform hover:-translate-y-2`;
      el.innerHTML = `
        ${imageUrl ? `<img src="${imageUrl}" alt="${catName}" class="absolute inset-0 w-full h-full object-cover mix-blend-multiply opacity-50 group-hover:scale-110 transition-transform duration-500" loading="lazy" />` : ''}
        <div class="relative z-10 bg-white/60 backdrop-blur-sm -mx-6 -mb-6 p-6">
          <h3 class="font-medium text-lg text-gray-900 capitalize mb-1">${catName.replace('-', ' ')}</h3>
          <span class="text-sm text-gray-600 flex items-center gap-1">
            Explore <i data-lucide="arrow-right" class="w-3 h-3"></i>
          </span>
        </div>
      `;
      categoriesContainer.appendChild(el);
      lucide.createIcons();
    }
  } catch (err) {
    console.error('Error fetching categories:', err);
    categoriesContainer.innerHTML = `<div class="text-gray-500">Failed to load categories.</div>`;
  }
}

// Fetch Products
async function loadProducts() {
  try {
    const res = await fetch(`${API_BASE}?limit=${limit}&skip=${skip}`);
    const data = await res.json();
    
    if (skip === 0) productsGrid.innerHTML = '';
    
    data.products.forEach((product, index) => {
      const delay = (index % 4) * 100;
      
      const el = document.createElement('div');
      el.className = 'group flex flex-col';
      el.setAttribute('data-aos', 'fade-up');
      el.setAttribute('data-aos-delay', delay);
      
      const productJson = JSON.stringify(product).replace(/'/g, "&#39;");
      
      el.innerHTML = `
        <div class="relative bg-gray-50 rounded-3xl aspect-[4/5] mb-4 overflow-hidden flex items-center justify-center p-8 transition-all hover:shadow-soft">
          <a href="/product.html?id=${product.id}" class="absolute inset-0 z-0"></a>
          <img src="${product.thumbnail}" alt="${product.title}" class="w-full h-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-110 pointer-events-none" loading="lazy" />
          
          <div class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
            <button class="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-soft text-gray-900 hover:bg-gray-900 hover:text-white transition-colors">
              <i data-lucide="heart" class="w-4 h-4"></i>
            </button>
          </div>
          
          <div class="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-4 group-hover:translate-y-0 z-10">
            <button class="w-full bg-gray-900 text-white py-3 rounded-2xl text-sm font-medium hover:bg-gray-800 transition-colors shadow-lg" onclick='window.addToCart(${productJson})'>
              Add to Cart
            </button>
          </div>
        </div>
        
        <div class="px-2">
          <div class="text-xs text-gray-400 mb-1 capitalize">${product.category}</div>
          <a href="/product.html?id=${product.id}" class="hover:underline"><h3 class="font-medium text-gray-900 mb-1 truncate">${product.title}</h3></a>
          <div class="flex items-center justify-between">
            <span class="text-gray-500">${cartStore.formatPrice(product.price)}</span>
            <div class="flex items-center text-xs text-amber-500 gap-1">
              <i data-lucide="star" class="w-3 h-3 fill-current"></i>
              <span class="text-gray-600">${product.rating}</span>
            </div>
          </div>
        </div>
      `;
      productsGrid.appendChild(el);
    });
    
    lucide.createIcons();
    skip += limit;
    
    if (skip >= data.total) {
      loadMoreBtn.style.display = 'none';
    }
  } catch (err) {
    console.error('Error fetching products:', err);
    if (skip === 0) productsGrid.innerHTML = `<div class="col-span-full text-center text-gray-500">Failed to load products.</div>`;
  }
}

// Global functions
window.addToCart = (product) => {
  cartStore.addToCart(product);
};

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  cartStore.updateBadge();
  initHeroSlideshow();
  initCategories();
  loadProducts();
  
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', loadProducts);
  }
});

// Add custom fadeIn animation globally
if (!document.getElementById('custom-animations')) {
  const style = document.createElement('style');
  style.id = 'custom-animations';
  style.innerHTML = `
    @keyframes fadeIn {
      from { opacity: 0.5; }
      to { opacity: 1; }
    }
  `;
  document.head.appendChild(style);
}
