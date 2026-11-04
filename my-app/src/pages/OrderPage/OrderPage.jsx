import React, { useState, useCallback, useEffect } from 'react';
import { Form, Input, Button, Radio, Card, List, message, Row, Col, Divider, Tag, Modal } from 'antd';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import moment from 'moment';

const OrderPage = () => {
    const user = useSelector((state) => state.user);
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [cartItems, setCartItems] = useState([]);
    const [totalPrice, setTotalPrice] = useState(0);
    const [loading, setLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [orderId, setOrderId] = useState('');
    const location = useLocation();
    const directItems = location.state?.directItems;
    const checkoutBookIds = location.state?.checkoutBookIds;
    const checkoutCartItemIds = location.state?.checkoutCartItemIds;
    
    const [couponCode, setCouponCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [finalPrice, setFinalPrice] = useState(0);
    const [couponApplied, setCouponApplied] = useState(null);
    const [availableCoupons, setAvailableCoupons] = useState([]);
    const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);

    const fetchCartPreview = useCallback(async (signal) => {
        try {
            const res = await axios.get(`${process.env.REACT_APP_API_URL}/cart`, {
                headers: { Authorization: `Bearer ${user.access_token}` }, signal
            });
            if (signal?.aborted) return;
            let items = Array.isArray(res.data) ? res.data : (res.data.items || []);

            // Chỉ hiển thị sản phẩm được chọn mua (hoặc combo mua ngay)
            if (Array.isArray(checkoutCartItemIds) && checkoutCartItemIds.length > 0) {
                items = items.filter(it => checkoutCartItemIds.includes(it.Cart_Item_ID));
            } else if (Array.isArray(checkoutBookIds) && checkoutBookIds.length > 0) {
                items = items.filter(it => checkoutBookIds.includes(it.Book_ID));
            }

            setCartItems(items);
            
            const total = items.reduce((sum, item) => sum + (item.Item_Price * item.Quantity), 0);
            setTotalPrice(total);
            setFinalPrice(total + 30000);

        } catch (error) {
            if (signal?.aborted || axios.isCancel(error)) return;
            console.error("Lỗi tải giỏ hàng", error);
        }
    }, [user.access_token, checkoutBookIds, checkoutCartItemIds]);

    const fetchAvailableCoupons = useCallback(async (signal) => {
        try {
            const res = await axios.get(`${process.env.REACT_APP_API_URL}/coupons`, { signal });
            if (signal?.aborted) return;
            setAvailableCoupons(res.data.coupons || []);
        } catch (error) {
            if (signal?.aborted || axios.isCancel(error)) return;
            console.error("Lỗi tải mã giảm giá", error);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        if (!user?.access_token) {
            setCartItems([]);
            navigate('/sign-in');
        } else {
            if (Array.isArray(directItems) && directItems.length > 0) {
                // Mua ngay trực tiếp: hoàn toàn độc lập với giỏ hàng
                setCartItems(directItems);
                const total = directItems.reduce((sum, item) => sum + (item.Item_Price * item.Quantity), 0);
                setTotalPrice(total);
                setFinalPrice(total + 30000);
            } else {
                fetchCartPreview(controller.signal);
            }
            fetchAvailableCoupons(controller.signal);
        }
        return () => controller.abort();
    }, [user?.access_token, navigate, fetchCartPreview, fetchAvailableCoupons, directItems]);

    useEffect(() => {
        form.setFieldsValue({ fullName: user.name, phone: user.phone, address: user.address, city: user.city });
    }, [form, user.name, user.phone, user.address, user.city]);

    const handleApplyCoupon = async (codeToApply) => {
        const code = codeToApply || couponCode;
        if (!code) return;

        try {
            const checkRes = await axios.get(
                `${process.env.REACT_APP_API_URL}/coupon/${code}`, 
                { headers: { Authorization: `Bearer ${user.access_token}` } }
            );

            const { minOrder } = checkRes.data;

            if (totalPrice < minOrder) {
                message.error(`Đơn hàng phải tối thiểu ${Number(minOrder).toLocaleString()} đ để dùng mã này.`);
                return;
            }

            const applyRes = await axios.post(
                `${process.env.REACT_APP_API_URL}/coupon/apply`,
                { couponCode: code, orderTotal: totalPrice },
                { headers: { Authorization: `Bearer ${user.access_token}` } }
            );

            const { discountAmount, finalTotal } = applyRes.data;

            setDiscount(discountAmount);
            setFinalPrice(finalTotal + 30000);
            setCouponApplied(code);
            setCouponCode(code);
            setIsCouponModalOpen(false);
            message.success(`Áp dụng mã giảm giá thành công! Giảm ${discountAmount.toLocaleString()} đ`);

        } catch (error) {
            message.error(error.response?.data?.error || "Mã giảm giá không hợp lệ.");
            handleRemoveCoupon();
        }
    };

    const handleRemoveCoupon = () => {
        setDiscount(0);
        setFinalPrice(totalPrice + 30000);
        setCouponApplied(null);
        setCouponCode('');
    };

    const handlePlaceOrder = async (values) => {
        setLoading(true);
        try {
            const payload = {
                fullName: values.fullName,
                phone: values.phone,
                address: values.address,
                city: values.city,
                shippingAddress: `${values.address}, ${values.city}`,
                shippingRecipient: values.fullName,
                shippingPhone: values.phone,
                shippingMethod: values.shippingMethod || 'Giao Hang Nhanh',
                paymentMethod: values.paymentMethod || 'COD',
                shippingFee: 30000,
                discountAmount: discount || 0,
                totalAmount: finalPrice
            };
            if (location.state?.bundleId) payload.bundleId = location.state.bundleId;
            if (Array.isArray(directItems) && directItems.length > 0) {
                payload.items = directItems;
            } else if (Array.isArray(checkoutCartItemIds) && checkoutCartItemIds.length > 0) {
                payload.cartItemIds = checkoutCartItemIds;
            } else if (Array.isArray(checkoutBookIds) && checkoutBookIds.length > 0) {
                payload.bookIds = checkoutBookIds;
            }

            const orderRes = await axios.post(`${process.env.REACT_APP_API_URL}/order`, payload, {
                headers: { Authorization: `Bearer ${user.access_token}` }
            });
            window.dispatchEvent(new Event('cartUpdated'));
            const newOrderId = orderRes.data.orderId; 
            setOrderId(newOrderId);

            await axios.post(`${process.env.REACT_APP_API_URL}/shipping`, {
                orderId: newOrderId,
                address: `${values.address}, ${values.city}`,
                trackingNum: `TRK-${Date.now()}`,
                logisticPartner: values.shippingMethod || 'Giao Hang Nhanh'
            }, {
                headers: { Authorization: `Bearer ${user.access_token}` }
            }).catch(err => console.warn("Shipping sync notice:", err.message));

            await axios.post(`${process.env.REACT_APP_API_URL}/payment`, {
                orderId: newOrderId,
                paymentMethod: values.paymentMethod,
                amount: finalPrice, 
                payStatus: values.paymentMethod === 'COD' ? 'pending' : 'success'
            }, {
                headers: { Authorization: `Bearer ${user.access_token}` }
            }).catch(err => console.warn("Payment sync notice:", err.message));

            setShowSuccess(true);
            setTimeout(() => {
                setShowSuccess(false);
                navigate('/my-order');
            }, 2500);

        } catch (error) {
            console.error("Lỗi đặt hàng:", error);
            message.error(error.response?.data?.error || "Đặt hàng thất bại. Vui lòng thử lại.");
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        overlay: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999
        },
        popup: {
            background: 'white',
            padding: '40px 60px',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
            textAlign: 'center',
            animation: 'fadeIn 0.3s ease'
        },
        icon: {
            fontSize: '60px',
            color: '#52c41a',
            display: 'block',
            marginBottom: '20px'
        },
        text: {
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#333'
        },
        orderInfo: {
            marginTop: '20px',
            fontSize: '14px',
            color: '#666'
        },
        orderId: {
            fontSize: '18px',
            color: '#1890ff',
            fontWeight: 'bold',
            marginTop: '10px'
        },
        total: {
            fontSize: '24px',
            color: '#ff4d4f',
            fontWeight: 'bold',
            marginTop: '10px'
        }
    };

    return (
        <div style={{ padding: '20px 100px', background: '#f5f5fa', minHeight: '100vh' }}>
            <h3>Thanh Toán & Đặt Hàng</h3>
            
            <Row gutter={24}>
                <Col span={14}>
                    <Card title="Thông tin giao hàng" bordered={false}>
                        <Form form={form} layout="vertical" onFinish={handlePlaceOrder}>
                            <Form.Item label="Họ tên người nhận" name="fullName" rules={[{ required: true, message: 'Nhập họ tên!' }]}>
                                <Input placeholder="Nguyễn Văn A" />
                            </Form.Item>
                            
                            <Form.Item label="Số điện thoại" name="phone" rules={[{ required: true, message: 'Nhập số điện thoại!' }]}>
                                <Input placeholder="0901234567" />
                            </Form.Item>

                            <Form.Item label="Địa chỉ nhận hàng" name="address" rules={[{ required: true, message: 'Nhập địa chỉ!' }]}>
                                <Input placeholder="Số nhà, tên đường..." />
                            </Form.Item>

                            <Form.Item label="Tỉnh/Thành phố" name="city" rules={[{ required: true, message: 'Nhập thành phố!' }]}>
                                <Input />
                            </Form.Item>

                            <Divider />

                            <Form.Item name="shippingMethod" label="Đơn vị vận chuyển" initialValue="Giao Hang Nhanh">
                                <Radio.Group>
                                    <Radio value="Giao Hang Nhanh">Giao hàng nhanh (30k)</Radio>
                                    <Radio value="Giao Hang Tiet Kiem">Giao hàng tiết kiệm (30k)</Radio>
                                    <Radio value="Viettel Post">Viettel Post (30k)</Radio>
                                </Radio.Group>
                            </Form.Item>

                            <Divider />

                            <Form.Item name="paymentMethod" label="Phương thức thanh toán" initialValue="COD" rules={[{ required: true }]}>
                                <Radio.Group>
                                    <Radio value="COD">Thanh toán khi nhận hàng (COD)</Radio>
                                    <Radio value="Credit Card">Thẻ tín dụng / Ghi nợ</Radio>
                                    <Radio value="E-Wallet">Ví điện tử (Momo/ZaloPay)</Radio>
                                </Radio.Group>
                            </Form.Item>
                        </Form>
                    </Card>
                </Col>

                <Col span={10}>
                    <Card title="Đơn hàng của bạn" bordered={false}>
                        <List
                            itemLayout="horizontal"
                            dataSource={cartItems}
                            renderItem={(item) => (
                                <List.Item>
                                    <List.Item.Meta
                                        title={item.Book_Title}
                                        description={`Số lượng: ${item.Quantity}`}
                                    />
                                    <div style={{ fontWeight: 'bold' }}>
                                        {(item.Item_Price * item.Quantity).toLocaleString()} đ
                                    </div>
                                </List.Item>
                            )}
                        />
                        <Divider />
                        
                        <div style={{ marginBottom: '20px' }}>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <Input 
                                    placeholder="Nhập mã giảm giá" 
                                    value={couponCode}
                                    onChange={(e) => setCouponCode(e.target.value)}
                                    disabled={!!couponApplied}
                                />
                                {couponApplied ? (
                                     <Button danger onClick={handleRemoveCoupon}>Hủy</Button>
                                ) : (
                                     <Button type="primary" onClick={() => handleApplyCoupon()}>Áp dụng</Button>
                                )}
                            </div>
                            <div style={{ marginTop: '10px' }}>
                                <Button type="link" onClick={() => setIsCouponModalOpen(true)} style={{ paddingLeft: 0 }}>
                                    Chọn mã ưu đãi khác ({availableCoupons.length})
                                </Button>
                            </div>
                        </div>

                        <Divider />

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <span style={{ fontSize: '16px' }}>Tạm tính:</span>
                            <span style={{ fontSize: '16px', fontWeight: 'bold' }}>{totalPrice.toLocaleString()} đ</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <span style={{ fontSize: '16px' }}>Phí vận chuyển:</span>
                            <span style={{ fontSize: '16px', fontWeight: 'bold' }}>30.000 đ</span>
                        </div>

                        {discount > 0 && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: 'green' }}>
                                <span style={{ fontSize: '16px' }}>Giảm giá ({couponApplied}):</span>
                                <span style={{ fontSize: '16px', fontWeight: 'bold' }}>- {discount.toLocaleString()} đ</span>
                            </div>
                        )}

                        <Divider style={{ margin: '10px 0' }} />

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', color: 'red', fontSize: '20px' }}>
                            <span>Tổng cộng:</span>
                            <span style={{ fontWeight: 'bold' }}>
                                {finalPrice > 0 ? finalPrice.toLocaleString() : (totalPrice + 30000).toLocaleString()} đ
                            </span>
                        </div>

                        <Button 
                            type="primary" 
                            size="large" 
                            block 
                            style={{ height: '50px', fontSize: '18px', background: '#ff4d4f', border: 'none' }}
                            onClick={() => form.submit()} 
                            loading={loading}
                        >
                            ĐẶT HÀNG
                        </Button>
                    </Card>
                </Col>
            </Row>

            <Modal 
                title="Chọn Mã Giảm Giá" 
                open={isCouponModalOpen} 
                onCancel={() => setIsCouponModalOpen(false)}
                footer={null}
            >
                <List
                    dataSource={availableCoupons}
                    renderItem={item => (
                        <List.Item>
                            <List.Item.Meta
                                title={<Tag color="green">{item.Code}</Tag>}
                                description={
                                    <div>
                                        <div>Giảm {item.Discount_type === 'percent' ? `${item.Discount_value}%` : `${Number(item.Discount_value).toLocaleString()}đ`}</div>
                                        <div style={{ fontSize: '12px', color: '#888' }}>
                                            Đơn tối thiểu: {Number(item.Min_order_value).toLocaleString()}đ
                                        </div>
                                        <div style={{ fontSize: '12px', color: '#888' }}>
                                            HSD: {item.Valid_to ? moment(item.Valid_to).format('DD/MM/YYYY') : 'Vô thời hạn'}
                                        </div>
                                    </div>
                                }
                            />
                            <Button 
                                type="primary" 
                                size="small" 
                                onClick={() => handleApplyCoupon(item.Code)}
                                disabled={totalPrice < item.Min_order_value}
                            >
                                Dùng ngay
                            </Button>
                        </List.Item>
                    )}
                />
            </Modal>

            {/* POPUP CUSTOM */}
            {showSuccess && (
                <div style={styles.overlay}>
                    <div style={styles.popup}>
                        <span style={styles.icon}>✔</span>
                        <span style={styles.text}>Đặt hàng thành công!</span>
                        <div style={styles.orderInfo}>
                            <div>Mã đơn hàng:</div>
                            <div style={styles.orderId}>{orderId}</div>
                            <div style={{ marginTop: '15px' }}>Tổng thanh toán:</div>
                            <div style={styles.total}>{finalPrice.toLocaleString()} đ</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrderPage;
