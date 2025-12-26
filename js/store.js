/**
 * Core Store Module
 * Implements a simple reactive state management using JS Proxies.
 */

const STORAGE_KEY = 'swiftshop_state';

// Load initial state from LocalStorage or use defaults
const initialState = {
    products: [],
    cart: JSON.parse(localStorage.getItem('swiftshop_cart') || '[]'),
    filters: {
        category: 'all',
        search: '',
        sort: 'featured'
    },
    ui: {
        isLoading: false,
        isCartOpen: false,
        selectedProduct: null, // Full product object for modal
        toasts: []
    }
};

// Create the Proxy
export const store = new Proxy(initialState, {
    set(target, property, value) {
        const changed = target[property] !== value;
        target[property] = value;

        // Persist cart to localStorage if it changes
        if (property === 'cart') {
            localStorage.setItem('swiftshop_cart', JSON.stringify(value));
        }

        // Notify subscribers
        if (window.__store_subscribers) {
            window.__store_subscribers.forEach(cb => cb({ ...target })); // Pass a clone to ensure reactivity in listeners
        }

        return true;
    },
    get(target, property) {
        return target[property];
    }
});

// Subscription helper
export function subscribe(callback) {
    if (!window.__store_subscribers) window.__store_subscribers = [];
    window.__store_subscribers.push(callback);
    // Immediate call with current state
    callback(store);
}

// Actions (Mutators)
export const actions = {
    setProducts(products) {
        store.products = products;
    },

    setLoading(isLoading) {
        store.ui = { ...store.ui, isLoading };
    },

    addToCart(product) {
        const cart = [...store.cart];
        const existing = cart.find(item => item.id === product.id);

        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }

        store.cart = cart;
        this.addToast(`Added ${product.title} to cart!`);
    },

    removeFromCart(productId) {
        store.cart = store.cart.filter(item => item.id !== productId);
    },

    updateQuantity(productId, delta) {
        const cart = store.cart.map(item => {
            if (item.id === productId) {
                const newQty = item.quantity + delta;
                return newQty > 0 ? { ...item, quantity: newQty } : null;
            }
            return item;
        }).filter(Boolean);
        store.cart = cart;
    },

    addToast(message, type = 'success') {
        const id = Date.now();
        store.ui = {
            ...store.ui,
            toasts: [...store.ui.toasts, { id, message, type }]
        };

        // Auto-remove toast
        setTimeout(() => {
            store.ui = {
                ...store.ui,
                toasts: store.ui.toasts.filter(t => t.id !== id)
            };
        }, 3000);
    },

    clearCart() {
        store.cart = [];
    },

    setFilters(newFilters) {
        store.filters = { ...store.filters, ...newFilters };
    },

    async openProductDetail(id) {
        // We can pass partial data from the grid first if needed, 
        // but here we'll just fetch full details to ensure accuracy
        this.setLoading(true);
        try {
            const { fetchProductById } = await import('./api.js');
            const product = await fetchProductById(id);
            store.ui = { ...store.ui, selectedProduct: product };
        } catch (err) {
            this.addToast("Failed to load product details", "error");
        } finally {
            this.setLoading(false);
        }
    },

    closeProductDetail() {
        store.ui = { ...store.ui, selectedProduct: null };
    }
};
