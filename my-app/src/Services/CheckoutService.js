import httpClient from './httpClient';

export async function getShippingOptions() {
    return (await httpClient.get('/checkout/shipping-options')).data.options;
}

export async function getQuote({ shippingOptionId, couponCode, bundleId }) {
    return (await httpClient.post('/checkout/quote', {
        shippingOptionId,
        ...(couponCode ? { couponCode } : {}),
        ...(bundleId ? { bundleId } : {}),
    })).data;
}

export async function createCheckout({
    requestId,
    recipient,
    phone,
    address,
    shippingOptionId,
    couponCode,
    paymentMethod,
    expectedQuote,
    bundleId,
}) {
    return (await httpClient.post('/checkout', {
        requestId,
        recipient,
        phone,
        address,
        shippingOptionId,
        ...(couponCode ? { couponCode } : {}),
        paymentMethod,
        expectedQuote,
        ...(bundleId ? { bundleId } : {}),
    })).data;
}

export async function simulatePaymentOutcome(orderId, outcome) {
    return (await httpClient.post(
        `/payments/${encodeURIComponent(orderId)}/simulated-outcome`,
        { outcome }
    )).data;
}

export async function retrySimulatedPayment(orderId) {
    return (await httpClient.post(
        `/payments/${encodeURIComponent(orderId)}/retry`
    )).data;
}

const CheckoutService = {
    getShippingOptions,
    getQuote,
    createCheckout,
    simulatePaymentOutcome,
    retrySimulatedPayment,
};

export default CheckoutService;
