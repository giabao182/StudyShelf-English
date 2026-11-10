import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    Button,
    Card,
    Descriptions,
    Empty,
    List,
    message,
    Popconfirm,
    Space,
    Spin,
    Steps,
    Tag,
    Typography,
} from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import moment from 'moment';
import httpClient from '../../Services/httpClient';
import CheckoutService from '../../Services/CheckoutService';
import useRequestScope from '../../hooks/useRequestScope';

const ORDER_LABELS = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    processing: 'Đang xử lý',
    shipping: 'Đang giao',
    delivered: 'Đã giao',
    canceled: 'Đã hủy',
};

const PAYMENT_LABELS = {
    pending: 'Chờ thanh toán',
    success: 'Đã thanh toán',
    failed: 'Thanh toán thất bại',
    canceled: 'Đã hủy thanh toán',
};

const formatVnd = amount => `${Number(amount || 0).toLocaleString('vi-VN')} đ`;

const OrderDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const user = useSelector(state => state.user);
    const [orderData, setOrderData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState('');
    const { scopeKey, capture, isCurrent } = useRequestScope(user, id);
    const loadSequence = React.useRef(0);

    const loadOrder = useCallback(async (signal, scope = capture()) => {
        if (!isCurrent(scope)) return;
        const sequence = ++loadSequence.current;
        setLoading(true);
        setError('');
        try {
            const config = signal ? { signal } : {};
            const response = await httpClient.get(`/order/${encodeURIComponent(id)}`, config);
            if (!signal?.aborted && isCurrent(scope) && sequence === loadSequence.current) {
                setOrderData(response.data);
            }
        } catch (requestError) {
            if (requestError?.name === 'CanceledError' || requestError?.code === 'ERR_CANCELED') {
                return;
            }
            if (!signal?.aborted && isCurrent(scope) && sequence === loadSequence.current) {
                const detail = requestError.apiError?.error || 'Không thể tải thông tin đơn hàng.';
                setError(detail);
            }
        } finally {
            if (!signal?.aborted && isCurrent(scope) && sequence === loadSequence.current) {
                setLoading(false);
            }
        }
    }, [id, capture, isCurrent]);

    useEffect(() => {
        if (!user?.access_token && !localStorage.getItem('access_token')) {
            navigate('/sign-in');
            return;
        }
        const controller = new AbortController();
        setActionLoading(false);
        loadOrder(controller.signal);

        return () => {
            controller.abort();
        };
    }, [scopeKey, id, loadOrder, navigate, user?.access_token]);

    const runPaymentOutcome = async outcome => {
        const scope = capture();
        if (actionLoading) return;
        setActionLoading(true);
        try {
            await CheckoutService.simulatePaymentOutcome(id, outcome);
            if (!isCurrent(scope)) return;
            message.success('Đã cập nhật kết quả thanh toán mô phỏng.');
            await loadOrder(undefined, scope);
        } catch (requestError) {
            if (!isCurrent(scope)) return;
            message.error(requestError.apiError?.error || 'Không thể cập nhật thanh toán.');
        } finally {
            if (isCurrent(scope)) setActionLoading(false);
        }
    };

    const retryPayment = async () => {
        const scope = capture();
        if (actionLoading) return;
        setActionLoading(true);
        try {
            await CheckoutService.retrySimulatedPayment(id);
            if (!isCurrent(scope)) return;
            message.success('Đã bắt đầu lại thanh toán mô phỏng.');
            await loadOrder(undefined, scope);
        } catch (requestError) {
            if (!isCurrent(scope)) return;
            message.error(requestError.apiError?.error || 'Không thể thử lại thanh toán.');
        } finally {
            if (isCurrent(scope)) setActionLoading(false);
        }
    };

    const cancelOrder = async () => {
        const scope = capture();
        if (actionLoading) return;
        setActionLoading(true);
        try {
            await httpClient.post(`/orders/${encodeURIComponent(id)}/cancel`);
            if (!isCurrent(scope)) return;
            message.success('Đơn hàng đã được hủy.');
            await loadOrder(undefined, scope);
        } catch (requestError) {
            if (!isCurrent(scope)) return;
            message.error(requestError.apiError?.error || 'Không thể hủy đơn hàng.');
        } finally {
            if (isCurrent(scope)) setActionLoading(false);
        }
    };

    if (loading) {
        return <div style={{ padding: 80, textAlign: 'center' }}><Spin size="large" /></div>;
    }
    if (error || !orderData) {
        return (
            <main style={{ maxWidth: 840, margin: '0 auto', padding: 24 }}>
                <Alert type="error" showIcon message={error || 'Không tìm thấy đơn hàng.'} />
                <Button style={{ marginTop: 16 }} onClick={() => navigate('/my-order')}>Quay lại đơn hàng</Button>
            </main>
        );
    }

    const { order, items = [] } = orderData;
    const orderStatus = order.Status || 'pending';
    const paymentStatus = order.Payment_Status || order.Pay_Status || 'pending';
    const paymentMethod = order.Selected_Payment_Method || order.Payment_method;
    const canSimulate = paymentMethod === 'SIMULATED'
        && ['pending', 'confirmed'].includes(orderStatus);
    const currentStep = ['pending', 'confirmed', 'processing', 'shipping', 'delivered'].indexOf(orderStatus);

    return (
        <main style={{ maxWidth: 1120, margin: '0 auto', padding: '24px 16px', minHeight: '70vh' }}>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/my-order')} style={{ marginBottom: 16 }}>
                Đơn hàng của tôi
            </Button>
            {location.state?.checkoutCreated && (
                <Alert
                    type="success"
                    showIcon
                    message={`Đặt hàng thành công: #${order.Order_ID}`}
                    description={paymentMethod === 'SIMULATED'
                        ? 'Đây là thanh toán mô phỏng; chọn một kết quả demo bên dưới, không có giao dịch tiền thật.'
                        : 'Đơn COD đang chờ xác nhận.'}
                    style={{ marginBottom: 16 }}
                />
            )}

            {orderStatus !== 'canceled' && (
                <Card style={{ marginBottom: 16 }}>
                    <Steps
                        current={Math.max(0, currentStep)}
                        items={[
                            { title: 'Chờ xác nhận' },
                            { title: 'Đã xác nhận' },
                            { title: 'Đang xử lý' },
                            { title: 'Đang giao' },
                            { title: 'Đã giao' },
                        ]}
                    />
                </Card>
            )}

            <Card title={`Đơn hàng #${order.Order_ID}`} style={{ marginBottom: 16 }}>
                <Descriptions column={{ xs: 1, sm: 2, lg: 3 }}>
                    <Descriptions.Item label="Ngày đặt">
                        {order.Order_date ? moment(order.Order_date).format('DD/MM/YYYY HH:mm') : '—'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Trạng thái đơn">
                        <Tag color={orderStatus === 'canceled' ? 'red' : 'blue'}>
                            {ORDER_LABELS[orderStatus] || orderStatus}
                        </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Trạng thái thanh toán">
                        <Tag color={paymentStatus === 'success' ? 'green' : 'gold'}>
                            {PAYMENT_LABELS[paymentStatus] || paymentStatus}
                        </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Phương thức thanh toán">
                        {paymentMethod === 'SIMULATED' ? 'Mô phỏng (demo)' : paymentMethod || '—'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Người nhận">{order.Shipping_Recipient || '—'}</Descriptions.Item>
                    <Descriptions.Item label="Số điện thoại">{order.Shipping_Phone || '—'}</Descriptions.Item>
                    <Descriptions.Item label="Địa chỉ" span={{ xs: 1, sm: 2, lg: 3 }}>
                        {order.Shipping_Address || '—'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Trạng thái giao hàng">
                        {order.Ship_Status || 'Chưa giao'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Mã vận đơn">{order.Tracking_num || '—'}</Descriptions.Item>
                </Descriptions>
            </Card>

            {canSimulate && paymentStatus === 'pending' && (
                <Alert
                    type="warning"
                    showIcon
                    message="Thanh toán mô phỏng — không kết nối cổng thanh toán và không thu tiền thật."
                    description={(
                        <Space wrap style={{ marginTop: 8 }}>
                            <Button type="primary" loading={actionLoading} onClick={() => runPaymentOutcome('success')}>
                                Mô phỏng thành công
                            </Button>
                            <Button loading={actionLoading} onClick={() => runPaymentOutcome('failure')}>
                                Mô phỏng thất bại
                            </Button>
                            <Button danger loading={actionLoading} onClick={() => runPaymentOutcome('cancel')}>
                                Mô phỏng hủy
                            </Button>
                        </Space>
                    )}
                    style={{ marginBottom: 16 }}
                />
            )}
            {canSimulate && ['failed', 'canceled'].includes(paymentStatus) && (
                <Alert
                    type="error"
                    showIcon
                    message="Thanh toán mô phỏng chưa hoàn tất."
                    action={<Button loading={actionLoading} onClick={retryPayment}>Thử lại</Button>}
                    style={{ marginBottom: 16 }}
                />
            )}
            {orderStatus === 'pending' && paymentStatus !== 'success' && (
                <div style={{ marginBottom: 16 }}>
                    <Popconfirm
                        title="Hủy đơn hàng này?"
                        description="Đơn hàng chỉ có thể hủy khi đang chờ xác nhận."
                        onConfirm={cancelOrder}
                        okText="Hủy đơn"
                        cancelText="Quay lại"
                    >
                        <Button danger loading={actionLoading}>Hủy đơn hàng</Button>
                    </Popconfirm>
                </div>
            )}

            <Card title={`Sản phẩm (${items.length})`}>
                {items.length === 0 ? <Empty description="Không có sản phẩm" /> : (
                    <List
                        dataSource={items}
                        renderItem={item => (
                            <List.Item>
                                <List.Item.Meta
                                    title={item.Title || item.Book_ID}
                                    description={[
                                        item.ISBN ? `ISBN: ${item.ISBN}` : null,
                                        `Số lượng: ${item.Quantity}`,
                                        item.source_bundle_id ? 'Từ combo' : null,
                                    ].filter(Boolean).join(' · ')}
                                />
                                <div style={{ textAlign: 'right' }}>
                                    <Typography.Text type="secondary">{formatVnd(item.Price)} / cuốn</Typography.Text>
                                    <div><Typography.Text strong>{formatVnd(item.Subtotal)}</Typography.Text></div>
                                </div>
                            </List.Item>
                        )}
                    />
                )}
                <div style={{ maxWidth: 380, marginLeft: 'auto', marginTop: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Tạm tính</span><strong>{formatVnd(order.Subtotal_Vnd)}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                        <span>Giảm giá</span><strong>-{formatVnd(order.Discount_Vnd)}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                        <span>Phí giao hàng</span><strong>{formatVnd(order.Shipping_Fee_Vnd)}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 18 }}>
                        <strong>Tổng cộng</strong><strong>{formatVnd(order.Total_Vnd)}</strong>
                    </div>
                </div>
            </Card>
        </main>
    );
};

export default OrderDetailPage;
