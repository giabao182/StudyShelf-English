import httpClient from './httpClient';

// Use Khoi's service as soon as it is merged. Until then keep the existing /cart contract.
const cartModules = process.env.NODE_ENV === 'test' ? null
    : require.context('.', false, /^\.\/CartService\.(js|jsx)$/);
export async function addStorefrontBook({ bookId, quantity }) {
    if (!Number.isSafeInteger(quantity) || quantity < 1) throw new Error('Số lượng không hợp lệ.');
    const key = cartModules?.keys()[0];
    const cart = key ? cartModules(key) : null;
    const add = cart?.addBook || cart?.default?.addBook;
    const data = add ? await add({ bookId, quantity }) : (await httpClient.post('/cart', { bookId, quantity })).data;
    window.dispatchEvent(new Event('cartUpdated'));
    return data;
}
