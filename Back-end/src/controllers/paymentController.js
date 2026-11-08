const paymentService = require('../services/paymentService');

exports.legacyPaymentUnavailable = (req, res) => {
    return res.status(410).json({
        code: 'LEGACY_PAYMENT_UNAVAILABLE',
        error: 'Thanh toán trực tiếp bằng số tiền/trạng thái từ client đã bị tắt.',
    });
};

function handlePaymentError(error, res) {
    const status = error.status || 500;
    if (status >= 500) {
        console.error('Payment simulation failed:', error.code || error.message);
    }
    return res.status(status).json({
        code: error.code || 'PAYMENT_ERROR',
        error: status >= 500 ? 'Không thể cập nhật thanh toán. Vui lòng thử lại.' : error.message,
    });
}

exports.simulatePaymentOutcome = async (req, res) => {
    try {
        const result = await paymentService.simulateOutcome(
            req.user.id,
            req.params.orderId,
            req.body?.outcome
        );
        return res.status(200).json(result);
    } catch (error) {
        return handlePaymentError(error, res);
    }
};

exports.retrySimulatedPayment = async (req, res) => {
    try {
        const result = await paymentService.retrySimulatedPayment(
            req.user.id,
            req.params.orderId
        );
        return res.status(200).json(result);
    } catch (error) {
        return handlePaymentError(error, res);
    }
};
