import httpClient from './httpClient';

function notifyCartUpdated() {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('cartUpdated'));
    }
}

export async function getCart() {
    return (await httpClient.get('/cart')).data;
}

export async function addBook({ bookId, quantity }) {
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

export async function addBundle({ bundleId, requestId }) {
    const cart = (await httpClient.post('/cart/bundles', { bundleId, requestId })).data;
    notifyCartUpdated();
    return cart;
}

const CartService = { getCart, addBook, setQuantity, removeItem, addBundle };

export default CartService;
