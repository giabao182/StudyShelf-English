import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Alert,
    Button,
    Card,
    Col,
    Empty,
    Form,
    Input,
    List,
    message,
    Radio,
    Row,
    Select,
    Space,
    Spin,
    Typography,
} from 'antd';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import CartService from '../../Services/CartService';
import CheckoutService from '../../Services/CheckoutService';
import useRequestScope from '../../hooks/useRequestScope';

const formatVnd = amount => `${Number(amount || 0).toLocaleString('vi-VN')} đ`;

function createRequestId() {
    if (!window.crypto?.randomUUID) {
        throw new Error('Secure checkout request IDs are not supported in this browser.');
    }
    return window.crypto.randomUUID();
}

const OrderPage = () => {
    const user = useSelector(state => state.user);
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const bundleId = searchParams.get('bundleId') || location.state?.bundleId || null;
    const isDirectBundle = Boolean(bundleId);
    const { scopeKey, capture, isCurrent } = useRequestScope(user, bundleId || 'cart');

    const [form] = Form.useForm();
    const requestId = useRef(null);
    const quoteSequence = useRef(0);
    const [cart, setCart] = useState({ items: [], subtotalVnd: 0 });
    const [shippingOptions, setShippingOptions] = useState([]);
    const [shippingOptionId, setShippingOptionId] = useState('STANDARD');
    const [couponInput, setCouponInput] = useState('');
    const [couponCode, setCouponCode] = useState('');
    const [quote, setQuote] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quoting, setQuoting] = useState(false);
    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState('');
    const [errorCode, setErrorCode] = useState('');
    const [needsReview, setNeedsReview] = useState(false);

    const refreshQuote = useCallback(async (optionId = shippingOptionId, code = couponInput.trim()) => {
        const scope = capture();
        const sequence = ++quoteSequence.current;
        setQuoting(true);
        setError('');
        setErrorCode('');
        try {
            const nextQuote = await CheckoutService.getQuote({
                shippingOptionId: optionId,
                couponCode: code,
                bundleId: bundleId || undefined,
            });
            if (!isCurrent(scope) || sequence !== quoteSequence.current) return null;
            setQuote(nextQuote);
            setShippingOptionId(optionId);
            setCouponCode(code);
            setNeedsReview(false);
            return nextQuote;
        } catch (requestError) {
            if (!isCurrent(scope) || sequence !== quoteSequence.current) return null;
            const messageText = requestError.apiError?.error || 'Không thể cập nhật báo giá.';
            setQuote(null);
            setCouponCode('');
            setError(messageText);
            setErrorCode(requestError.apiError?.code || '');
            return null;
        } finally {
            if (isCurrent(scope) && sequence === quoteSequence.current) setQuoting(false);
        }
    }, [bundleId, couponInput, shippingOptionId, capture, isCurrent]);

    useEffect(() => {
        if (!user?.access_token && !localStorage.getItem('access_token')) {
            navigate('/sign-in');
            return;
        }

        let mounted = true;
        const scope = capture();
        async function loadCheckout() {
            setLoading(true);
            setError('');
            setErrorCode('');
            setQuote(null);
            setCouponCode('');
            setCouponInput('');
            setNeedsReview(false);
            setQuoting(false);
            setPlacing(false);
            try {
                const [cartResult, options] = await Promise.all([
                    bundleId ? Promise.resolve({ items: [], subtotalVnd: 0 }) : CartService.getCart(),
                    CheckoutService.getShippingOptions(),
                ]);
                if (!mounted || !isCurrent(scope)) return;
                setCart(cartResult);
                setShippingOptions(options);
                const initialOption = options[0]?.id || 'STANDARD';
                setShippingOptionId(initialOption);
                form.setFieldsValue({
                    recipient: String(user?.name || ''),
                    phone: String(user?.phone || ''),
                    address: String(user?.address || ''),
                    paymentMethod: 'COD',
                });
                const initialQuote = await CheckoutService.getQuote({
                    shippingOptionId: initialOption,
                    bundleId: bundleId || undefined,
                });
                if (mounted && isCurrent(scope)) setQuote(initialQuote);
            } catch (requestError) {
                if (mounted && isCurrent(scope)) setError(requestError.apiError?.error || 'Không thể tải dữ liệu checkout.');
            } finally {
                if (mounted && isCurrent(scope)) setLoading(false);
            }
        }

        loadCheckout();
        return () => { mounted = false; };
    }, [scopeKey, bundleId, form, navigate, user?.access_token, user?.address, user?.name, user?.phone, capture, isCurrent]);

    const applyCoupon = async () => {
        const scope = capture();
        const code = couponInput.trim();
        if (!code) {
            setCouponCode('');
            await refreshQuote(shippingOptionId, '');
            return;
        }
        const nextQuote = await refreshQuote(shippingOptionId, code);
        if (!isCurrent(scope)) return;
        if (!nextQuote) return;
        message.success('Đã xác nhận mã giảm giá trong báo giá từ máy chủ.');
    };

    const placeOrder = async values => {
        const scope = capture();
        if (!quote) {
            message.error('Vui lòng cập nhật báo giá trước khi đặt hàng.');
            return;
        }
        setPlacing(true);
        setError('');
        setErrorCode('');
        try {
            const payload = {
                recipient: values.recipient,
                phone: values.phone,
                address: values.address,
                shippingOptionId,
                couponCode,
                paymentMethod: values.paymentMethod,
                expectedQuote: quote,
                bundleId: bundleId || undefined,
            };
            const canonicalSignature = JSON.stringify({
                scopeKey,
                bundleId: bundleId || null,
                recipient: values.recipient,
                phone: values.phone,
                address: values.address,
                shippingOptionId,
                couponCode: couponCode || null,
                paymentMethod: values.paymentMethod,
                totalVnd: quote.totalVnd,
                items: quote.items?.map(it => [it.itemId, it.bookId, Number(it.quantity), Number(it.unitPriceVnd)]),
            });
            if (requestId.current?.scope !== scope || requestId.current?.signature !== canonicalSignature) {
                requestId.current = { scope, signature: canonicalSignature, key: createRequestId() };
            }
            const result = await CheckoutService.createCheckout({ ...payload, requestId: requestId.current.key });
            if (!isCurrent(scope)) return;
            navigate(`/my-order/${encodeURIComponent(result.orderId)}`, {
                state: { checkoutCreated: true, paymentMethod: result.paymentMethod },
            });
        } catch (requestError) {
            if (!isCurrent(scope)) return;
            const detail = requestError.response?.data?.details;
            const code = requestError.apiError?.code;
            if (['PRICE_CHANGED', 'CART_CHANGED', 'QUOTE_CHANGED'].includes(code)) {
                if (detail?.quote) setQuote(detail.quote);
                else setQuote(null);
                setNeedsReview(true);
            } else if (code === 'OUT_OF_STOCK') {
                setQuote(null);
            }
            setErrorCode(code || '');
            setError(requestError.apiError?.error || 'Đặt hàng thất bại. Vui lòng thử lại.');
        } finally {
            if (isCurrent(scope)) setPlacing(false);
        }
    };

    if (loading) {
        return <div style={{ padding: 80, textAlign: 'center' }}><Spin size="large" /></div>;
    }

    if (!isDirectBundle && !cart.items?.length && !error) {
        return (
            <main style={{ maxWidth: 840, margin: '0 auto', padding: 24 }}>
                <Card><Empty description="Giỏ hàng đang trống">
                    <Button type="primary" onClick={() => navigate('/cart')}>Quay lại giỏ hàng</Button>
                </Empty></Card>
            </main>
        );
    }

    if (isDirectBundle && !quote?.items?.length && error) {
        return (
            <main style={{ maxWidth: 840, margin: '0 auto', padding: 24 }}>
                <Card>
                    <Empty description={error || 'Combo học tập không có sản phẩm khả dụng'}>
                        <Button type="primary" onClick={() => navigate('/recommendations')}>Xem combo khác</Button>
                    </Empty>
                </Card>
            </main>
        );
    }

    return (
        <main style={{ maxWidth: 1120, margin: '0 auto', padding: '24px 16px', minHeight: '70vh' }}>
            <Typography.Title level={2}>
                {isDirectBundle ? 'Mua ngay Combo học tập' : 'Checkout'}
            </Typography.Title>
            <Typography.Paragraph type="secondary">
                {isDirectBundle
                    ? 'Đơn hàng mua nhanh dành riêng cho combo đề xuất. Sách hiện có trong giỏ hàng vẫn được lưu giữ an toàn.'
                    : 'Giá, mã giảm giá và phí giao hàng được tính lại trên máy chủ. Các phương thức giao hàng dưới đây là demo.'}
            </Typography.Paragraph>

            {isDirectBundle && (
                <Alert
                    type="info"
                    showIcon
                    message="Thanh toán trực tiếp combo đề xuất"
                    description="Bạn đang thanh toán riêng combo này. Các sản phẩm bạn đã thêm vào giỏ hàng trước đó không bị ảnh hưởng và vẫn còn nguyên trong giỏ hàng."
                    style={{ marginBottom: 16 }}
                />
            )}

            {error && (
                <Alert
                    type="error"
                    showIcon
                    message={error}
                    action={['OUT_OF_STOCK', 'BUDGET_EXCEEDED', 'INVALID_BUNDLE'].includes(errorCode)
                        ? (isDirectBundle
                            ? <Button onClick={() => navigate(`/bundles/${encodeURIComponent(bundleId)}`)}>Quay lại combo</Button>
                            : <Button onClick={() => navigate('/cart')}>Sửa giỏ hàng</Button>)
                        : ['PRICE_CHANGED', 'CART_CHANGED', 'QUOTE_CHANGED'].includes(errorCode)
                            ? <Button onClick={() => refreshQuote()}>Cập nhật báo giá</Button>
                            : null}
                    style={{ marginBottom: 16 }}
                />
            )}
            {needsReview && (
                <Alert
                    type="warning"
                    showIcon
                    message="Giá đã thay đổi"
                    description="Hãy kiểm tra báo giá mới bên dưới rồi xác nhận đặt hàng lại."
                    style={{ marginBottom: 16 }}
                />
            )}

            <Row gutter={[20, 20]}>
                <Col xs={24} lg={14}>
                    <Card title="Thông tin nhận hàng">
                        <Form form={form} layout="vertical" onFinish={placeOrder}>
                            <Form.Item name="recipient" label="Người nhận" rules={[{ type: 'string', required: true, whitespace: true, max: 100, message: 'Vui lòng nhập tên người nhận.' }]}>
                                <Input maxLength={100} autoComplete="name" />
                            </Form.Item>
                            <Form.Item name="phone" label="Số điện thoại" rules={[{ type: 'string', required: true, whitespace: true, max: 20, message: 'Vui lòng nhập số điện thoại hợp lệ.' }]}>
                                <Input maxLength={20} autoComplete="tel" />
                            </Form.Item>
                            <Form.Item name="address" label="Địa chỉ" rules={[{ type: 'string', required: true, whitespace: true, max: 200, message: 'Vui lòng nhập địa chỉ nhận hàng.' }]}>
                                <Input.TextArea maxLength={200} rows={3} autoComplete="street-address" />
                            </Form.Item>
                            <Form.Item label="Phương thức giao hàng">
                                <Select
                                    value={shippingOptionId}
                                    options={shippingOptions.map(option => ({
                                        value: option.id,
                                        label: `${option.label} - ${formatVnd(option.feeVnd)} (${option.eta})`,
                                    }))}
                                    onChange={value => {
                                        setShippingOptionId(value);
                                        setQuote(null);
                                        refreshQuote(value, couponCode);
                                    }}
                                />
                            </Form.Item>
                            <Form.Item name="paymentMethod" label="Thanh toán" rules={[{ required: true }]}>
                                <Radio.Group>
                                    <Space direction="vertical">
                                        <Radio value="COD">Thanh toán khi nhận hàng (COD)</Radio>
                                        <Radio value="SIMULATED">Thanh toán mô phỏng (demo, không thu tiền thật)</Radio>
                                    </Space>
                                </Radio.Group>
                            </Form.Item>
                            <Button type="primary" htmlType="submit" size="large" block loading={placing} disabled={!quote || needsReview || quoting || placing}>
                                Đặt hàng
                            </Button>
                        </Form>
                    </Card>
                </Col>
                <Col xs={24} lg={10}>
                    <Card title="Báo giá từ máy chủ">
                        <Space.Compact style={{ width: '100%', marginBottom: 16 }}>
                            <Input
                                aria-label="Mã giảm giá"
                                placeholder="Mã giảm giá (không bắt buộc)"
                                value={couponInput}
                                onChange={event => {
                                    ++quoteSequence.current;
                                    setQuoting(false);
                                    setCouponInput(event.target.value);
                                    setNeedsReview(true);
                                }}
                                onPressEnter={applyCoupon}
                            />
                            <Button onClick={applyCoupon} loading={quoting}>Áp dụng</Button>
                        </Space.Compact>
                        <List
                            dataSource={quote?.items || []}
                            locale={{ emptyText: 'Chưa có báo giá' }}
                            renderItem={item => (
                                <List.Item>
                                    <List.Item.Meta
                                        title={item.title || item.bookId}
                                        description={`${item.quantity} x ${formatVnd(item.unitPriceVnd)}${item.sourceBundleId ? ' · Combo' : ''}`}
                                    />
                                    <Typography.Text>{formatVnd(item.lineTotalVnd)}</Typography.Text>
                                </List.Item>
                            )}
                        />
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
                            <span>Tạm tính</span><strong>{formatVnd(quote?.subtotalVnd)}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                            <span>Giảm giá {quote?.couponCode ? `(${quote.couponCode})` : ''}</span>
                            <strong>-{formatVnd(quote?.discountVnd)}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                            <span>Giao hàng ({quote?.shippingOption?.label || 'chưa chọn'})</span>
                            <strong>{formatVnd(quote?.shippingFeeVnd)}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, fontSize: 18 }}>
                            <strong>Tổng cộng</strong><strong>{formatVnd(quote?.totalVnd)}</strong>
                        </div>
                        <Button
                            block
                            style={{ marginTop: 16 }}
                            loading={quoting}
                            onClick={() => refreshQuote()}
                        >
                            Cập nhật báo giá
                        </Button>
                    </Card>
                </Col>
            </Row>
        </main>
    );
};

export default OrderPage;
