import React, { useEffect, useState, useCallback } from 'react';
import { Table, Button, Popconfirm } from 'antd';
import { DeleteOutlined, ShoppingCartOutlined, FormOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const CartPage = () => {
    const user = useSelector((state) => state.user);
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // Kiểm tra token còn hạn
    const isTokenValid = useCallback(() => {
        const token = user?.access_token || localStorage.getItem('access_token');
        if (!token) return false;
        
        try {
            const decoded = jwtDecode(token);
            return decoded.exp * 1000 > Date.now();
        } catch {
            return false;
        }
    }, [user?.access_token]);

    // Lấy giỏ hàng
    const fetchCart = useCallback(async () => {
        setLoading(true);
        try {
            const token = user?.access_token || localStorage.getItem('access_token');
            if (!token) {
                navigate('/sign-in');
                return;
            }

            const res = await axios.get(`${process.env.REACT_APP_API_URL}/cart`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const items = Array.isArray(res.data)
                ? res.data
                : (res.data.items || []);

            const itemsWithKey = items.map((item, index) => ({
                ...item,
                key: item.Cart_Item_ID || index
            }));

            setCartItems(itemsWithKey);
        } catch {
            // Không pop-up, không notification
        } finally {
            setLoading(false);
        }
    }, [user?.access_token, navigate]);

    useEffect(() => {
        if (!isTokenValid()) {
            navigate('/sign-in');
            return;
        }
        fetchCart();
    }, [isTokenValid, fetchCart, navigate]);

    // Xóa sản phẩm
    const handleRemoveItem = useCallback(async (itemId) => {
        try {
            const token = user?.access_token || localStorage.getItem('access_token');
            if (!token) {
                navigate('/sign-in');
                return;
            }

            await axios.delete(
                `${process.env.REACT_APP_API_URL}/cart/${itemId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            await fetchCart();
        } catch (error) {
            // Không hiện notification
        }
    }, [user?.access_token, navigate, fetchCart]);

    // Chuyển sang trang orders
    const handleCheckout = useCallback(() => {
        navigate('/orders');
    }, [navigate]);

    // Table columns
    const columns = [
        {
            title: 'Sản phẩm',
            dataIndex: 'Book_Title',
            key: 'title',
            width: '35%',
            render: (text) => <strong>{text || 'Không có tên'}</strong>
        },
        {
            title: 'Giá',
            dataIndex: 'Item_Price',
            key: 'price',
            width: '15%',
            render: (price) => `${(price || 0).toLocaleString()} đ`
        },
        {
            title: 'Số lượng',
            dataIndex: 'Quantity',
            key: 'quantity',
            width: '15%',
            align: 'center'
        },
        {
            title: 'Thành tiền',
            key: 'total',
            width: '20%',
            render: (_, record) => {
                const total = (record.Item_Price || 0) * (record.Quantity || 0);
                return (
                    <span style={{ fontWeight: 'bold', color: 'red' }}>
                        {total.toLocaleString()} đ
                    </span>
                );
            }
        },
        {
            title: 'Thao tác',
            key: 'action',
            width: '15%',
            align: 'center',
            render: (_, record) => (
                <Popconfirm
                    title="Xác nhận xóa"
                    description={`Bạn có chắc muốn xóa "${record.Book_Title}"?`}
                    onConfirm={() => handleRemoveItem(record.Cart_Item_ID)}
                    okText="Xóa"
                    cancelText="Hủy"
                    okButtonProps={{ danger: true }}
                >
                    <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                    >
                        Xóa
                    </Button>
                </Popconfirm>
            )
        }
    ];

    const grandTotal = cartItems.reduce(
        (sum, item) => sum + ((item.Item_Price || 0) * (item.Quantity || 0)),
        0
    );

    return (
        <div style={{ padding: '20px 120px', background: '#efefef', minHeight: '100vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2><FormOutlined /> Đơn hàng của bạn</h2>
                <Button 
                    type="default" 
                    size="large"
                    onClick={() => navigate('/my-order')}
                    style={{ fontWeight: 500 }}
                >
                    Xem đơn hàng của tôi
                </Button>
            </div>

            <h2><ShoppingCartOutlined /> Giỏ hàng của bạn</h2>

            <Table
                columns={columns}
                dataSource={cartItems}
                rowKey="Cart_Item_ID"
                loading={loading}
                pagination={false}
                style={{ marginTop: 20 }}
                locale={{ emptyText: 'Giỏ hàng trống' }}
                bordered
            />

            {cartItems.length > 0 && (
                <div
                    style={{
                        marginTop: 20,
                        background: '#fff',
                        padding: 20,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderRadius: 8,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}
                >
                    <div>
                        Tổng sản phẩm: <strong>{cartItems.length}</strong>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                        <div style={{ fontSize: 18 }}>
                            Tổng cộng:{' '}
                            <span style={{ color: 'red', fontWeight: 'bold', fontSize: 24 }}>
                                {grandTotal.toLocaleString()} đ
                            </span>
                        </div>

                        <Button
                            type="primary"
                            size="large"
                            style={{ background: 'rgb(255, 66, 78)', border: 'none' }}
                            onClick={handleCheckout}
                        >
                            Mua hàng
                        </Button>
                    </div>
                </div>
            )}
            
        </div>
    );
};

export default CartPage;