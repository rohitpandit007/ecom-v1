/**
 * Cart Module Utility Bridge
 * This module now bridges to the centralized store.js logic
 * to ensure consistency across the application while maintaining
 * compatibility with older scripts like checkout.html.
 */

import { store, actions } from './store.js';

/**
 * Retrieves the current cart from the centralized store.
 */
export function getCart() {
    return store.cart;
}

/**
 * Adds a product to the cart via store actions.
 */
export function addToCart(product) {
    actions.addToCart(product);
    return store.cart;
}

/**
 * Removes an item entirely from the cart via store actions.
 */
export function removeFromCart(productId) {
    actions.removeFromCart(productId);
    return store.cart;
}

/**
 * Updates the quantity of a specific item via store actions.
 */
export function updateQuantity(productId, delta) {
    actions.updateQuantity(productId, delta);
    return store.cart;
}

/**
 * Returns the total number of items in the cart.
 */
export function getCartCount() {
    return store.cart.reduce((total, item) => total + item.quantity, 0);
}

/**
 * Calculates the total price of all items in the cart.
 */
export function getCartTotal() {
    return store.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

/**
 * Clears the cart via store actions.
 */
export function clearCart() {
    actions.clearCart();
}
