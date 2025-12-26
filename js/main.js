/**
 * Main Application Orchestrator
 */

import { fetchProducts, fetchCategories, fetchProductsByCategory, searchProducts } from './api.js';
import { store, actions, subscribe } from './store.js';
import { components } from './components.js';

// --- DOM References ---
const elements = {
    productGrid: document.getElementById('product-grid'),
    categoryList: document.getElementById('category-list'),
    searchInput: document.getElementById('search-input'),
    searchForm: document.getElementById('search-form'),
    sortSelect: document.getElementById('sort-select'),
    cartCountBadge: document.getElementById('cart-count'),
    pageTitle: document.getElementById('page-title'),
    toastContainer: document.getElementById('toast-container'),
    emptyState: document.getElementById('empty-state'),
    loadMoreBtn: document.getElementById('load-more-btn'),
    modalContainer: document.getElementById('modal-container')
};

let currentOffset = 0;
const PAGE_SIZE = 20;

// --- Initialization ---
async function init() {
    setupEventListeners();
    renderCategories();

    // Subscribe to store changes (Reactive UI)
    subscribe(renderUI);

    // Initial Load
    await loadProducts();
}

/**
 * Loads products based on current filters
 */
async function loadProducts(isAppend = false) {
    if (!isAppend) {
        actions.setLoading(true);
        currentOffset = 0;
    }

    const { category, search } = store.filters;

    let result;
    if (search) {
        result = await searchProducts(search);
    } else if (category === 'all') {
        result = await fetchProducts({ limit: PAGE_SIZE, skip: currentOffset });
    } else {
        result = await fetchProductsByCategory(category);
    }

    if (isAppend) {
        actions.setProducts([...store.products, ...result.products]);
    } else {
        actions.setProducts(result.products);
    }

    actions.setLoading(false);

    // Manage Load More button visibility
    if (elements.loadMoreBtn) {
        const total = result.total || 0;
        const count = isAppend ? store.products.length : result.products.length;
        const hasMore = category === 'all' && !search && total > (currentOffset + PAGE_SIZE);
        elements.loadMoreBtn.classList.toggle('hidden', !hasMore);
    }
}

/**
 * Renders categories into the sidebar
 */
async function renderCategories() {
    const categories = await fetchCategories();
    elements.categoryList.innerHTML += categories.map(cat => `
        <button class="filter-btn" data-category="${cat.slug || cat}">${cat.name || cat}</button>
    `).join('');
}

/**
 * Main Render Loop
 * Syncs the DOM with the Store state
 */
function renderUI(state) {
    // 1. Update Cart Badge
    const count = state.cart.reduce((t, i) => t + i.quantity, 0);
    elements.cartCountBadge.textContent = count;
    elements.cartCountBadge.classList.toggle('hidden', count === 0);

    // 2. Update Product Grid
    if (state.ui.isLoading) {
        elements.productGrid.innerHTML = Array(8).fill(components.Skeleton()).join('');
        // 2. Render Products
    } else if (state.products.length === 0 && !state.ui.isLoading) {
        elements.productGrid.innerHTML = '';
        elements.emptyState.classList.remove('hidden');
    } else {
        elements.emptyState.classList.add('hidden');

        // Apply local sorting
        let displayProducts = [...state.products];
        const sortValue = state.filters.sort;
        if (sortValue === 'price-asc') displayProducts.sort((a, b) => a.price - b.price);
        if (sortValue === 'price-desc') displayProducts.sort((a, b) => b.price - a.price);
        if (sortValue === 'title-asc') displayProducts.sort((a, b) => a.title.localeCompare(b.title));

        elements.productGrid.innerHTML = displayProducts.map(p => {
            const cartItem = state.cart.find(item => item.id === p.id);
            return components.ProductCard(p, cartItem);
        }).join('');
    }

    // 3. Update Toasts
    elements.toastContainer.innerHTML = state.ui.toasts.map(components.Toast).join('');

    // 4. Update Product Detail Modal
    if (state.ui.selectedProduct) {
        const cartItem = state.cart.find(item => item.id === state.ui.selectedProduct.id);
        elements.modalContainer.innerHTML = components.ProductDetail(state.ui.selectedProduct, cartItem);
        elements.modalContainer.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Prevent background scroll
    } else {
        elements.modalContainer.innerHTML = '';
        elements.modalContainer.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

/**
 * Event Listeners
 */
function setupEventListeners() {
    // Category Filtering
    elements.categoryList.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;

        // Update UI state
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update Store
        actions.setFilters({ category: btn.dataset.category, search: '' });
        elements.searchInput.value = '';
        loadProducts();
    });

    // Search (Debounced)
    let searchTimer;
    elements.searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
            actions.setFilters({ search: e.target.value.trim(), category: 'all' });
            loadProducts();
        }, 500);
    });

    // Sorting
    elements.sortSelect.addEventListener('change', (e) => {
        actions.setFilters({ sort: e.target.value });
    });

    // Add to Cart (Delegated)
    elements.productGrid.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.add-to-cart-btn');
        if (addBtn) {
            const product = JSON.parse(addBtn.dataset.product);
            actions.addToCart(product);
            return;
        }

        const qtyBtn = e.target.closest('.qty-btn-inline');
        if (qtyBtn) {
            const id = parseInt(qtyBtn.dataset.id);
            const delta = parseInt(qtyBtn.dataset.delta);
            actions.updateQuantity(id, delta);
        }
    });

    // Load More
    if (elements.loadMoreBtn) {
        elements.loadMoreBtn.addEventListener('click', () => {
            currentOffset += PAGE_SIZE;
            loadProducts(true);
        });
    }

    // Product Detail Click (Image/Title)
    elements.productGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.product-card');
        const isAction = e.target.closest('.add-to-cart-btn') || e.target.closest('.qty-btn-inline');

        if (card && !isAction) {
            const id = parseInt(card.dataset.id);
            actions.openProductDetail(id);
        }
    });

    // Modal Actions (Close / Overlay Click / Qty in modal)
    elements.modalContainer.addEventListener('click', (e) => {
        if (e.target.id === 'modal-overlay' || e.target.closest('#modal-close')) {
            actions.closeProductDetail();
            return;
        }

        // Delegated Qty Controls in Modal
        const qtyBtn = e.target.closest('.qty-btn-inline');
        if (qtyBtn) {
            const id = parseInt(qtyBtn.dataset.id);
            const delta = parseInt(qtyBtn.dataset.delta);
            actions.updateQuantity(id, delta);
            return;
        }

        const addBtn = e.target.closest('.add-to-cart-btn');
        if (addBtn) {
            const product = JSON.parse(addBtn.dataset.product);
            actions.addToCart(product);
        }
    });

    // Prevent form submission
    elements.searchForm.addEventListener('submit', e => e.preventDefault());
}

// Service Worker disabled for full-stack development to avoid caching stale scripts
/*
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(err => console.log('SW registration failed:', err));
    });
}
*/

document.addEventListener('DOMContentLoaded', init);