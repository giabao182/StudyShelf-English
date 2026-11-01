exports.legacyPaymentUnavailable = (req, res) => {
    return res.status(410).json({
        code: 'LEGACY_PAYMENT_UNAVAILABLE',
        error: 'Thanh toán trực tiếp bằng số tiền/trạng thái từ client đã bị tắt.',
    });
};