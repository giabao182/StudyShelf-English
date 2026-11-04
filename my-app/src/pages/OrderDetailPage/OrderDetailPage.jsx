import React, { useCallback, useEffect, useState } from 'react';
import { Card, Table, Tag, Button, Row, Col, Spin, message, Descriptions, Steps, Empty } from 'antd';
import { ArrowLeftOutlined, ShoppingOutlined, ClockCircleOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import moment from 'moment';

const OrderDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = useSelector((state) => state.user);
    
    const [orderData, setOrderData] = useState(null);
    const [loading, setLoading] = useState(false);

    const fetchOrderDetail = useCallback(async (signal) => {
        setLoading(true);
        try {
            const res = await axios.get(`${process.env.REACT_APP_API_URL}/order/${id}`, {
                headers: { Authorization: `Bearer ${user.access_token}` }, signal
            });
            if (signal?.aborted) return;
            setOrderData(res.data);
        } catch (error) {
            if (signal?.aborted || axios.isCancel(error)) return;
            console.error("Lỗi tải chi tiết đơn hàng:", error);
            message.error("Không thể tải thông tin đơn hàng.");
            navigate('/my-order');
        }
        finally { if (!signal?.aborted) setLoading(false); }
    }, [id, user.access_token, navigate]);

    useEffect(() => {
        const controller = new AbortController();
        setOrderData(null);
        if (user?.access_token && id) {
            fetchOrderDetail(controller.signal);
        } else if (!user?.access_token) {
            setLoading(false);
            navigate('/sign-in');
        }
        return () => controller.abort();
    }, [id, user?.access_token, fetchOrderDetail, navigate]);

    if (loading || !orderData) {
        return (
            <div style={{ textAlign: 'center', padding: '100px', minHeight: '100vh' }}>
                <Spin size="large" tip="Đang tải thông tin đơn hàng..." />
            </div>
        );
    }

    const { order, items } = orderData;

    // Cấu hình cột cho bảng sản phẩm
    const columns = [
        {
            title: 'Sản phẩm',
            dataIndex: 'Title',
            key: 'title',
            width: '45%',
            render: (text, record) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {record.Cover_URL && (
                        <img 
                            src={record.Cover_URL} 
                            alt={text} 
                            style={{ 
                                width: 50, 
                                height: 70, 
                                objectFit: 'cover',
                                borderRadius: '4px',
                                border: '1px solid #f0f0f0'
                            }} 
                        />
                    )}
                    <div>
                        <div style={{ fontWeight: 600, marginBottom: '4px' }}>{text}</div>
                        <div style={{ fontSize: '12px', color: '#888' }}>ISBN: {record.ISBN}</div>
                    </div>
                </div>
            )
        },
        {
            title: 'Đơn giá',
            dataIndex: 'Price',
            key: 'price',
            align: 'right',
            render: (price) => (
                <span style={{ fontWeight: 500 }}>
                    {Number(price).toLocaleString('vi-VN')} đ
                </span>
            )
        },
        {
            title: 'Số lượng',
            dataIndex: 'Quantity',
            key: 'qty',
            align: 'center',
            render: (qty) => <span style={{ fontWeight: 500 }}>x{qty}</span>
        },
        {
            title: 'Thành tiền',
            dataIndex: 'Subtotal',
            key: 'subtotal',
            align: 'right',
            render: (sub) => (
                <span style={{ color: '#ff4d4f', fontWeight: 600, fontSize: '15px' }}>
                    {Number(sub).toLocaleString('vi-VN')} đ
                </span>
            )
        }
    ];

    // Render trạng thái đơn hàng
    const renderStatus = (status) => {
        const statusConfig = {
            pending: { color: 'orange', text: 'Chờ xác nhận', icon: <ClockCircleOutlined /> },
            confirmed: { color: 'blue', text: 'Đã xác nhận', icon: <CheckCircleOutlined /> },
            shipping: { color: 'cyan', text: 'Đang giao', icon: <ShoppingOutlined /> },
            delivered: { color: 'green', text: 'Đã giao', icon: <CheckCircleOutlined /> },
            canceled: { color: 'red', text: 'Đã hủy', icon: <CloseCircleOutlined /> }
        };

        const config = statusConfig[status?.toLowerCase()] || statusConfig.pending;
        
        return (
            <Tag 
                icon={config.icon} 
                color={config.color} 
                style={{ fontSize: '14px', padding: '6px 12px', fontWeight: 500 }}
            >
                {config.text}
            </Tag>
        );
    };

    // Xác định bước hiện tại cho Steps
    const getStepStatus = (status) => {
        const statusMap = {
            pending: 0,
            confirmed: 1,
            shipping: 2,
            delivered: 3,
            canceled: -1
        };
        return statusMap[status?.toLowerCase()] || 0;
    };

    const currentStep = getStepStatus(order.Status);

    return (
        <div style={{ 
            padding: '20px', 
            background: '#f0f2f5', 
            minHeight: '100vh',
            maxWidth: '1400px',
            margin: '0 auto'
        }}>
            {/* Header */}
            <div style={{ marginBottom: '20px' }}>
                <Button 
                    icon={<ArrowLeftOutlined />} 
                    onClick={() => navigate('/my-order')} 
                    size="large"
                >
                    Quay lại danh sách đơn hàng
                </Button>
            </div>

            {/* Order Status Timeline */}
            {order.Status !== 'canceled' && (
                <Card style={{ marginBottom: '20px' }}>
                    <Steps 
                        current={currentStep}
                        items={[
                            {
                                title: 'Chờ xác nhận',
                                icon: <ClockCircleOutlined />
                            },
                            {
                                title: 'Đã xác nhận',
                                icon: <CheckCircleOutlined />
                            },
                            {
                                title: 'Đang giao hàng',
                                icon: <ShoppingOutlined />
                            },
                            {
                                title: 'Đã giao',
                                icon: <CheckCircleOutlined />
                            }
                        ]}
                    />
                </Card>
            )}

            <Row gutter={[16, 16]}>
                {/* Cột trái: Thông tin đơn hàng */}
                <Col xs={24} lg={8}>
                    {/* Thông tin chung */}
                    <Card 
                        title={<span style={{ fontSize: '16px', fontWeight: 600 }}>Thông tin đơn hàng</span>}
                        style={{ marginBottom: '16px' }}
                    >
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Mã đơn hàng">
                                <span style={{ fontWeight: 600, color: '#1890ff' }}>
                                    #{order.Order_ID}
                                </span>
                            </Descriptions.Item>
                            <Descriptions.Item label="Ngày đặt hàng">
                                {moment(order.Order_date).format('DD/MM/YYYY HH:mm')}
                            </Descriptions.Item>
                            <Descriptions.Item label="Trạng thái">
                                {renderStatus(order.Status)}
                            </Descriptions.Item>
                        </Descriptions>

                        <div style={{ 
                            marginTop: '24px', 
                            paddingTop: '24px', 
                            borderTop: '2px solid #f0f0f0' 
                        }}>
                            <div style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '12px'
                            }}>
                                <span style={{ fontSize: '15px' }}>Tạm tính:</span>
                                <span style={{ fontSize: '15px', fontWeight: 500 }}>
                                    {Number(order.Total_price).toLocaleString('vi-VN')} đ
                                </span>
                            </div>
                            <div style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '12px'
                            }}>
                                <span style={{ fontSize: '15px' }}>Phí vận chuyển:</span>
                                <span style={{ fontSize: '15px', fontWeight: 500 }}>
                                    Miễn phí
                                </span>
                            </div>
                            <div style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                paddingTop: '12px',
                                borderTop: '1px solid #f0f0f0'
                            }}>
                                <span style={{ fontSize: '18px', fontWeight: 600 }}>Tổng cộng:</span>
                                <span style={{ 
                                    color: '#ff4d4f', 
                                    fontWeight: 700, 
                                    fontSize: '22px' 
                                }}>
                                    {Number(order.Total_price).toLocaleString('vi-VN')} đ
                                </span>
                            </div>
                        </div>
                    </Card>

                    {/* Thông tin người nhận - Optional */}
                    {order.Shipping_address && (
                        <Card 
                            title={<span style={{ fontSize: '16px', fontWeight: 600 }}>Thông tin nhận hàng</span>}
                        >
                            <Descriptions column={1} size="small">
                                <Descriptions.Item label="Người nhận">
                                    {order.Customer_name || 'N/A'}
                                </Descriptions.Item>
                                <Descriptions.Item label="Số điện thoại">
                                    {order.Phone || 'N/A'}
                                </Descriptions.Item>
                                <Descriptions.Item label="Địa chỉ">
                                    {order.Shipping_address}
                                </Descriptions.Item>
                            </Descriptions>
                        </Card>
                    )}
                </Col>

                {/* Cột phải: Danh sách sản phẩm */}
                <Col xs={24} lg={16}>
                    <Card 
                        title={
                            <span style={{ fontSize: '16px', fontWeight: 600 }}>
                                Danh sách sản phẩm ({items?.length || 0})
                            </span>
                        }
                    >
                        {items && items.length > 0 ? (
                            <Table 
                                columns={columns} 
                                dataSource={items} 
                                pagination={false} 
                                rowKey="Order_detail_ID"
                                style={{ marginTop: '16px' }}
                            />
                        ) : (
                            <Empty description="Không có sản phẩm nào" />
                        )}
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default OrderDetailPage;
