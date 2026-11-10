import httpClient from './httpClient';
import {
    createCheckout,
    getQuote,
    getShippingOptions,
    retrySimulatedPayment,
    simulatePaymentOutcome,
} from './CheckoutService';

jest.mock('./httpClient', () => ({
    __esModule: true,
    default: {
        get: jest.fn(),
        post: jest.fn(),
    },
}));

describe('CheckoutService', () => {
    beforeEach(() => jest.clearAllMocks());

    it('loads server-owned shipping options and quote inputs', async () => {
        httpClient.get.mockResolvedValue({ data: { options: [{ id: 'STANDARD' }] } });
        httpClient.post.mockResolvedValue({ data: { totalVnd: 100 } });

        await getShippingOptions();
        await getQuote({ shippingOptionId: 'EXPRESS', couponCode: 'SAVE10' });

        expect(httpClient.get).toHaveBeenCalledWith('/checkout/shipping-options');
        expect(httpClient.post).toHaveBeenCalledWith('/checkout/quote', {
            shippingOptionId: 'EXPRESS',
            couponCode: 'SAVE10',
        });
    });

    it('submits one idempotent checkout with the server quote, never a client amount', async () => {
        httpClient.post.mockResolvedValue({ data: { orderId: 'ORD001' } });
        const request = {
            requestId: '00000000-0000-4000-8000-000000000001',
            recipient: 'Buyer One',
            phone: '+84901234567',
            address: '1 Main Street',
            shippingOptionId: 'STANDARD',
            paymentMethod: 'COD',
            expectedQuote: { totalVnd: 200 },
        };

        await createCheckout(request);

        expect(httpClient.post).toHaveBeenCalledWith('/checkout', request);
        expect(httpClient.post.mock.calls[0][1]).not.toHaveProperty('amount');
    });

    it('calls only the simulated payment and retry endpoints', async () => {
        httpClient.post.mockResolvedValue({ data: { paymentStatus: 'success' } });

        await simulatePaymentOutcome('ORD001', 'success');
        await retrySimulatedPayment('ORD001');

        expect(httpClient.post).toHaveBeenNthCalledWith(
            1,
            '/payments/ORD001/simulated-outcome',
            { outcome: 'success' }
        );
        expect(httpClient.post).toHaveBeenNthCalledWith(2, '/payments/ORD001/retry');
    });

    it('passes bundleId for direct bundle checkout in getQuote and createCheckout', async () => {
        httpClient.post.mockResolvedValue({ data: { isDirectBundle: true, bundleId: 'BND001' } });

        await getQuote({ shippingOptionId: 'STANDARD', bundleId: 'BND001' });
        expect(httpClient.post).toHaveBeenCalledWith('/checkout/quote', {
            shippingOptionId: 'STANDARD',
            bundleId: 'BND001',
        });

        await createCheckout({
            requestId: '00000000-0000-4000-8000-000000000002',
            recipient: 'Direct Buyer',
            phone: '+84901234567',
            address: 'Direct Address',
            shippingOptionId: 'STANDARD',
            paymentMethod: 'COD',
            expectedQuote: { totalVnd: 280000, bundleId: 'BND001' },
            bundleId: 'BND001',
        });

        expect(httpClient.post).toHaveBeenCalledWith('/checkout', {
            requestId: '00000000-0000-4000-8000-000000000002',
            recipient: 'Direct Buyer',
            phone: '+84901234567',
            address: 'Direct Address',
            shippingOptionId: 'STANDARD',
            paymentMethod: 'COD',
            expectedQuote: { totalVnd: 280000, bundleId: 'BND001' },
            bundleId: 'BND001',
        });
    });
});
