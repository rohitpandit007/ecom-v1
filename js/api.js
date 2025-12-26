/**
 * API Module - Professional Quality
 * Now integrated with our local FastAPI Backend
 */

const API_BASE = "http://localhost:8001/api";

/**
 * Fetch products with pagination and filtering
 */
export async function fetchProducts({ skip = 0, limit = 20, category = 'all', search = '' } = {}) {
    try {
        let url = `${API_BASE}/products?skip=${skip}&limit=${limit}`;
        if (category && category !== 'all') url += `&category=${category}`;
        if (search) url += `&search=${search}`;

        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch products");
        return await response.json();
    } catch (error) {
        console.error("API Error (fetchProducts):", error);
        return { products: [], total: 0 };
    }
}

/**
 * Search products (Managed via fetchProducts in local API)
 */
export async function searchProducts(query) {
    return fetchProducts({ search: query, category: 'all' });
}

/**
 * Fetch product by ID (Full Details)
 */
export async function fetchProductById(id) {
    try {
        const response = await fetch(`${API_BASE}/products/${id}`);
        if (!response.ok) throw new Error("Product not found");
        return await response.json();
    } catch (error) {
        console.error("API Error (fetchProductById):", error);
        return null;
    }
}

/**
 * Fetch all categories
 */
export async function fetchCategories() {
    try {
        const response = await fetch(`${API_BASE}/categories`);
        if (!response.ok) throw new Error("Failed to fetch categories");
        return await response.json();
    } catch (error) {
        console.error("API Error (fetchCategories):", error);
        return [];
    }
}

/**
 * Fetch products by category
 */
export async function fetchProductsByCategory(category) {
    return fetchProducts({ category });
}

/**
 * Submit Order to Backend
 */
export async function submitOrder(orderData) {
    try {
        const response = await fetch(`${API_BASE}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        if (!response.ok) throw new Error("Failed to process order");
        return await response.json();
    } catch (error) {
        console.error("API Error (submitOrder):", error);
        throw error;
    }
}
