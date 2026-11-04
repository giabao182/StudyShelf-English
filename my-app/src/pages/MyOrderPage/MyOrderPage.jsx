import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Empty, List, message, Popconfirm, Space, Spin, Tag, Typography } from 'antd';
import { EyeOutlined, ShoppingOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import httpClient from '../../Services/httpClient';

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

const STATUS_COLORS = {
    pending: 'orange',
    confirmed: 'blue',
    processing: 'geekblue',
    shipping: 'cyan',
    delivered: 'green',
    canceled: 'red',
};

const formatVnd = amount => `${Number(amount || 0).toLocaleString('vi-VN')} đ`;

const MyOrderPage = () => {
    const user = useSelector(state => state.user);
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadOrders = useCallback(async () => {
        setLoading(true);
        try {
            const response = await httpClient.get('/orders');
            setOrders(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            message.error(error.apiError?.error || 'Không thể tải lịch sử đơn hàng.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!user?.access_token && !localStorage.getItem('access_token')) {
            navigate('/sign-in');
            return;
        }
        loadOrders();
    }, [loadOrders, navigate, user?.access_token]);

    const cancelOrder = async orderId => {
        try {
            await httpClient.post(`/orders/${encodeURIComponent(orderId)}/cancel`);
            message.success('Đã hủy đơn hàng; tồn kho được cập nhật an toàn.');
            await loadOrders();
        } catch (error) {
            message.error(error.apiError?.error || 'Không thể hủy đơn hàng.');
        }
    };

    return (
        <main style={{ maxWidth: 1040, margin: '0 auto', padding: '24px 16px', minHeight: '70vh' }}>
            <Typography.Title level={2}><ShoppingOutlined /> Đơn hàng của tôi</Typography.Title>
            {loading ? <div style={{ padding: 64, textAlign: 'center' }}><Spin size="large" /></div> : (
                <List
                    dataSource={orders}
                    locale={{ emptyText: <Empty description="Bạn chưa có đơn hàng" /> }}
                    renderItem={order => {
                        const orderStatus = order.Order_Status || order.Status || 'pending';
                        const paymentStatus = order.Pay_Status || 'pending';
                        const total = order.Total_Vnd ?? order.Total_Paid ?? order.Total_price;
                        const paymentMethod = order.Payment_method === 'SIMULATED'
                            ? 'Mô phỏng (demo)'
                            : order.Payment_method || '—';
                        return (
                            <List.Item>
                                <Card style={{ width: '100%' }} size="small">
                                    <div style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: 12,
                                    }}>
                                        <div>
                                            <Typography.Title level={5} style={{ margin: 0 }}>
                                                Đơn #{order.Order_ID}
                                            </Typography.Title>
                                            <Typography.Text type="secondary">
                                                {order.Order_date ? moment(order.Order_date).format('DD/MM/YYYY HH:mm') : '—'}
                                            </Typography.Text>
                                        </div>
                                        <Space wrap>
                                            <Tag color={STATUS_COLORS[orderStatus] || 'default'}>
                                                {ORDER_LABELS[orderStatus] || orderStatus}
                                            </Tag>
                                            <Tag color={paymentStatus === 'success' ? 'green' : 'gold'}>
                                                {PAYMENT_LABELS[paymentStatus] || paymentStatus}
                                            </Tag>
                                            <Tag color={order.Ship_Status === 'delivered' ? 'green' : 'blue'}>
                                                Giao hàng: {order.Ship_Status || 'chưa giao'}
                                            </Tag>
                                        </Space>
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: 12,
                                        marginTop: 16,
                                    }}>
                                        <div>
                                            <Typography.Text type="secondary">Phương thức: </Typography.Text>
                                            <Typography.Text>{paymentMethod}</Typography.Text>
                                            <div><Typography.Text strong>Tổng: {formatVnd(total)}</Typography.Text></div>
                                        </div>
                                        <Space wrap>
                                            <Button
                                                icon={<EyeOutlined />}
                                                onClick={() => navigate(`/my-order/${encodeURIComponent(order.Order_ID)}`)}
                                            >
                                                Chi tiết
                                            </Button>
                                            {orderStatus === 'pending' && (
                                                <Popconfirm
                                                    title="Hủy đơn hàng này?"
                                                    description="Đơn chỉ được hủy khi đang chờ xác nhận."
                                                    onConfirm={() => cancelOrder(order.Order_ID)}
                                                    okText="Hủy đơn"
                                                    cancelText="Quay lại"
                                                >
                                                    <Button danger>Hủy đơn</Button>
                                                </Popconfirm>
                                            )}
                                        </Space>
                                    </div>
                                </Card>
                            </List.Item>
                        );
                    }}
                />
            )}
        </main>
    );
};

export default MyOrderPage;
