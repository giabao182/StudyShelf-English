import httpClient from './httpClient';

const cartModules = process.env.NODE_ENV === 'test' ? null
    : require.context('.', false, /^\.\/CartService\.(js|jsx)$/);
export async function addStorefrontBook({ bookId, quantity }) {
    if (!Number.isSafeInteger(quantity) || quantity < 1) throw new Error('Số lượng không hợp lệ.');
    const key = cartModules?.keys()[0];
    const cart = key ? cartModules(key) : null;
    const add = cart?.addBook || cart?.default?.addBook;
    const data = add ? await add({ bookId, quantity }) : (await httpClient.post('/cart', { bookId, quantity })).data;
    if (!add) window.dispatchEvent(new Event('cartUpdated'));
    return data;
}
