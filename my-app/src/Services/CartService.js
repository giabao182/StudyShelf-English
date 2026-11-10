import httpClient from './httpClient';

function notifyCartUpdated() {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('cartUpdated'));
    }
}

export async function getCart() {
    return (await httpClient.get('/cart')).data;
}

export async function addBook({ bookId, quantity = 1 }) {
    const cart = (await httpClient.post('/cart', { bookId, quantity })).data;
    notifyCartUpdated();
    return cart;
}

export async function setQuantity({ itemId, quantity }) {
    const cart = (await httpClient.patch(`/cart/${encodeURIComponent(itemId)}`, { quantity })).data;
    notifyCartUpdated();
    return cart;
}

export async function removeItem(itemId) {
    const cart = (await httpClient.delete(`/cart/${encodeURIComponent(itemId)}`)).data;
    notifyCartUpdated();
    return cart;
}

function generateUuid() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
}

export async function addBundle(payload) {
    const bundleId = typeof payload === 'string' ? payload : payload?.bundleId;
    const requestId = (typeof payload === 'object' && payload?.requestId) || generateUuid();
    const cart = (await httpClient.post('/cart/bundles', { bundleId, requestId })).data;
    notifyCartUpdated();
    return cart;
}

// Aliases for compatibility with Phong recommendation UI
export const addBundleToCart = addBundle;
export const removeCartItem = removeItem;

const CartService = {
    getCart,
    addBook,
    setQuantity,
    removeItem,
    removeCartItem,
    addBundle,
    addBundleToCart,
};

export default CartService;
