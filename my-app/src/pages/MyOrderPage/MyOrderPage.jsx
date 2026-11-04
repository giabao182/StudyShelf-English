import React, { useCallback, useEffect, useState } from 'react';
import { Table, Tag, Button, message } from 'antd';
import { ShoppingOutlined, EyeOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';

const MyOrderPage = () => {
    const user = useSelector((state) => state.user);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // 1. Hàm lấy lịch sử đơn hàng
    const fetchMyOrders = useCallback(async (signal) => {
        setLoading(true);
        try {
            const res = await axios.get(`${process.env.REACT_APP_API_URL}/orders`, {
                headers: { Authorization: `Bearer ${user.access_token}` }, signal
            });
            if (signal?.aborted) return;
            setOrders(res.data);
        } catch (error) {
            if (signal?.aborted || axios.isCancel(error)) return;
            console.error("Lỗi tải lịch sử đơn hàng:", error);
            message.error("Không thể tải lịch sử đơn hàng.");
        }
        finally { if (!signal?.aborted) setLoading(false); }
    }, [user.access_token]);

    useEffect(() => {
        const controller = new AbortController();
        if (user?.access_token) {
            fetchMyOrders(controller.signal);
        } else {
            setOrders([]);
            setLoading(false);
            navigate('/sign-in');
        }
        return () => controller.abort();
    }, [user?.access_token, fetchMyOrders, navigate]);

    // 2. Cấu hình cột cho bảng
    const columns = [
        {
            title: 'Mã đơn hàng',
            dataIndex: 'Order_ID',
            key: 'id',
            render: (text) => <strong>{text}</strong>,
        },
        {
            title: 'Ngày đặt',
            dataIndex: 'Order_date',
            key: 'date',
            render: (date) => moment(date).format('DD/MM/YYYY HH:mm'),
            sorter: (a, b) => new Date(a.Order_date) - new Date(b.Order_date),
        },
        {
            title: 'Tổng tiền',
            dataIndex: 'Total_Paid',
            key: 'total',
            render: (price) => price ? 
                <span style={{ color: 'red', fontWeight: 'bold' }}>{Number(price).toLocaleString('vi-VN')} đ</span> 
                : 'Chưa thanh toán',
        },
        {
            title: 'Thanh toán',
            dataIndex: 'Payment_method',
            key: 'payment',
            render: (method) => method || 'Chưa chọn',
        },
        {
            title: 'Trạng thái đơn',
            dataIndex: 'Order_Status',
            key: 'status',
            render: (status) => {
                let color = 'geekblue';
                if (status === 'confirmed') color = 'green';
                if (status === 'canceled') color = 'volcano';
                if (status === 'pending') color = 'gold';
                return (
                    <Tag color={color} key={status}>
                        {status?.toUpperCase()}
                    </Tag>
                );
            },
        },
        {
            title: 'Vận chuyển',
            dataIndex: 'Ship_Status',
            key: 'shipping',
            render: (status) => {
                if (!status) return <Tag>Chưa giao</Tag>;
                let color = 'default';
                if (status === 'delivered') color = 'success';
                if (status === 'shipping') color = 'processing';
                return <Tag color={color}>{status.toUpperCase()}</Tag>;
            }
        },
        {
            title: 'Địa chỉ nhận',
            dataIndex: 'Shipping_Address',
            key: 'address',
            ellipsis: true, // Cắt bớt nếu quá dài
        },
        {
            title: 'Chi tiết',
            key: 'action',
            render: (_, record) => (
                <Button 
                    icon={<EyeOutlined />} 
                    onClick={() => navigate(`/my-order/${record.Order_ID}`)} // (Optional) Trang chi tiết đơn hàng
                >
                    Xem
                </Button>
            ),
        },
    ];

    return (
        <div style={{ padding: '20px 120px', background: '#f5f5fa', minHeight: '100vh' }}>
            <h2 style={{ marginBottom: '20px' }}>
                <ShoppingOutlined style={{ marginRight: '10px' }} />
                Đơn hàng của tôi
            </h2>

            <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                <Table 
                    columns={columns} 
                    dataSource={orders} 
                    rowKey="Order_ID"
                    loading={loading}
                    pagination={{ pageSize: 10 }}
                />
            </div>
        </div>
    );
};

export default MyOrderPage;
