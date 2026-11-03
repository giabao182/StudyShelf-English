import httpClient from './httpClient';
import { addBook, addBundle, getCart, removeItem, setQuantity } from './CartService';

jest.mock('./httpClient', () => ({
    __esModule: true,
    default: {
        get: jest.fn(),
        post: jest.fn(),
        patch: jest.fn(),
        delete: jest.fn(),
    },
}));

describe('CartService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('uses the shared HTTP client for cart reads and absolute quantity updates', async () => {
        httpClient.get.mockResolvedValue({ data: { items: [], subtotalVnd: 0 } });
        httpClient.patch.mockResolvedValue({ data: { items: [], subtotalVnd: 0 } });

        await getCart();
        await setQuantity({ itemId: 'CI001', quantity: 3 });

        expect(httpClient.get).toHaveBeenCalledWith('/cart');
        expect(httpClient.patch).toHaveBeenCalledWith('/cart/CI001', { quantity: 3 });
    });

    it('adds a standalone book and emits cartUpdated after success', async () => {
        const eventListener = jest.fn();
        window.addEventListener('cartUpdated', eventListener);
        httpClient.post.mockResolvedValue({ data: { items: [], subtotalVnd: 0 } });

        await addBook({ bookId: 'BOK001', quantity: 2 });

        expect(httpClient.post).toHaveBeenCalledWith('/cart', {
            bookId: 'BOK001',
            quantity: 2,
        });
        expect(eventListener).toHaveBeenCalledTimes(1);
        window.removeEventListener('cartUpdated', eventListener);
    });

    it('removes items and adds a bundle with its stable retry request ID', async () => {
        httpClient.delete.mockResolvedValue({ data: { items: [], subtotalVnd: 0 } });
        httpClient.post.mockResolvedValue({ data: { items: [], subtotalVnd: 0 } });
        const request = {
            bundleId: '00000000-0000-4000-8000-000000000001',
            requestId: '00000000-0000-4000-8000-000000000002',
        };

        await removeItem('CI001');
        await addBundle(request);

        expect(httpClient.delete).toHaveBeenCalledWith('/cart/CI001');
        expect(httpClient.post).toHaveBeenCalledWith('/cart/bundles', request);
    });
});
