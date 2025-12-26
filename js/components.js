/**
 * UI Component Module
 * Contains pure functions to generate HTML strings for UI components.
 */

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
};

export const components = {
    /**
     * Product Card Component
     */
    ProductCard(product, cartItem = null) {
        const isInCart = !!cartItem;
        const quantity = cartItem ? cartItem.quantity : 0;

        return `
            <article class="product-card" data-id="${product.id}">
                <div class="product-image-container">
                    <img src="${product.thumbnail}" alt="${product.title}" class="product-image" loading="lazy">
                </div>
                <div class="product-info">
                    <h3 class="product-title" title="${product.title}">${product.title}</h3>
                    <p class="product-price">${formatCurrency(product.price)}</p>
                    
                    ${isInCart ? `
                        <div class="grid-qty-controls">
                            <button class="qty-btn-inline" data-id="${product.id}" data-delta="-1">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                            </button>
                            <span class="inline-qty">${quantity}</span>
                            <button class="qty-btn-inline" data-id="${product.id}" data-delta="1">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                            </button>
                        </div>
                    ` : `
                        <button class="btn-primary add-to-cart-btn" 
                                data-product='${JSON.stringify({
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail
        }).replace(/'/g, "&apos;")}'>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                            Add to Cart
                        </button>
                    `}
                </div>
            </article>
        `;
    },

    /**
     * Toast Component
     */
    Toast({ message, type }) {
        return `
            <div class="toast toast-${type}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                <span>${message}</span>
            </div>
        `;
    },

    /**
     * Skeleton Card Loader
     */
    Skeleton() {
        return `<div class="skeleton-card"></div>`;
    },

    /**
     * Product Detail Modal Component
     */
    ProductDetail(product, cartItem = null) {
        const isInCart = !!cartItem;
        const quantity = cartItem ? cartItem.quantity : 0;

        return `
            <div class="modal-overlay" id="modal-overlay">
                <div class="modal-content product-detail-modal">
                    <button class="modal-close" id="modal-close">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                    
                    <div class="detail-grid">
                        <div class="detail-gallery">
                            <img src="${product.images[0] || product.thumbnail}" alt="${product.title}" class="main-detail-image">
                            ${product.images.length > 1 ? `
                                <div class="thumbnail-strip">
                                    ${product.images.slice(0, 4).map(img => `
                                        <img src="${img}" class="strip-thumb" alt="thumbnail">
                                    `).join('')}
                                </div>
                            ` : ''}
                        </div>
                        
                        <div class="detail-info">
                            <div class="detail-header">
                                <span class="detail-category">${product.category}</span>
                                <h2 class="detail-title">${product.title}</h2>
                                <div class="detail-meta">
                                    <span class="detail-rating">★ ${product.rating}</span>
                                    <span class="detail-stock ${product.stock < 10 ? 'low-stock' : ''}">
                                        ${product.stock < 10 ? `Only ${product.stock} left!` : 'In Stock'}
                                    </span>
                                </div>
                            </div>
                            
                            <p class="detail-description">${product.description}</p>
                            
                            <div class="detail-pricing">
                                <span class="detail-price">${formatCurrency(product.price)}</span>
                                ${product.discountPercentage ? `<span class="detail-discount">-${Math.round(product.discountPercentage)}%</span>` : ''}
                            </div>
                            
                            <div class="detail-actions">
                                ${isInCart ? `
                                    <div class="grid-qty-controls detail-qty">
                                        <button class="qty-btn-inline" data-id="${product.id}" data-delta="-1">
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                                        </button>
                                        <span class="inline-qty">${quantity}</span>
                                        <button class="qty-btn-inline" data-id="${product.id}" data-delta="1">
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                                        </button>
                                    </div>
                                ` : `
                                    <button class="btn-primary add-to-cart-btn detail-add-btn" 
                                            data-product='${JSON.stringify({
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail
        }).replace(/'/g, "&apos;")}'>
                                        Add to Cart
                                    </button>
                                `}
                            </div>
                            
                            <div class="detail-features">
                                <div class="feature-item">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                                    <span>Free Delivery</span>
                                </div>
                                <div class="feature-item">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                                    <span>Secure Payment</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Empty State Component
     */
    EmptyState(message = "No results found") {
        return `
            <div class="empty-state">
                <h2>${message}</h2>
                <p>Try adjusting your filters or search terms.</p>
            </div>
        `;
    }
};
