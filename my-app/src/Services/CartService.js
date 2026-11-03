import { httpClient } from './httpClient';

/**
 * PHONG-18 & KHOI-09: CartService
 * Quản lý giỏ hàng và thêm trọn bộ combo sách vào giỏ
 */

export async function addBundleToCart({ bundleId, requestId }) {
  if (!bundleId) throw new Error('Mã combo không hợp lệ.');
  const idKey = requestId || `${bundleId}-${Date.now()}`;
  const { data } = await httpClient.post('/cart/bundle', { bundleId, requestId: idKey });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('cartUpdated'));
  }
  return data;
}

export async function addBook({ bookId, quantity = 1 }) {
  if (!Number.isSafeInteger(quantity) || quantity < 1) throw new Error('Số lượng không hợp lệ.');
  const { data } = await httpClient.post('/cart', { bookId, quantity });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('cartUpdated'));
  }
  return data;
}

export async function getCart() {
  const { data } = await httpClient.get('/cart');
  return data;
}

export async function removeCartItem(itemId) {
  const { data } = await httpClient.delete(`/cart/${itemId}`);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('cartUpdated'));
  }
  return data;
}

const CartService = {
  addBundleToCart,
  addBook,
  getCart,
  removeCartItem,
};

export default CartService;
