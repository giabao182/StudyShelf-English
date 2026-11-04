import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Empty, InputNumber, Space, Spin, Typography, message } from 'antd';
import { DeleteOutlined, MinusOutlined, PlusOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import CartService from '../../Services/CartService';

const formatVnd = amount => `${Number(amount || 0).toLocaleString('vi-VN')} đ`;

const CartPage = () => {
    const user = useSelector(state => state.user);
    const navigate = useNavigate();
    const [cart, setCart] = useState({ items: [], subtotalVnd: 0 });
    const [loading, setLoading] = useState(true);
    const [busyItemId, setBusyItemId] = useState(null);
    const [error, setError] = useState('');

    const loadCart = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const result = await CartService.getCart();
            setCart(result);
        } catch (requestError) {
            const detail = requestError.apiError?.error || 'Không thể tải giỏ hàng. Vui lòng thử lại.';
            setError(detail);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!user?.access_token && !localStorage.getItem('access_token')) {
            navigate('/sign-in');
            return undefined;
        }
        loadCart();
        const handleCartUpdated = () => loadCart();
        window.addEventListener('cartUpdated', handleCartUpdated);
        return () => window.removeEventListener('cartUpdated', handleCartUpdated);
    }, [loadCart, navigate, user?.access_token]);

    const changeQuantity = async (item, quantity) => {
        if (!Number.isSafeInteger(quantity) || quantity < 1) return;
        setBusyItemId(item.itemId);
        try {
            setCart(await CartService.setQuantity({ itemId: item.itemId, quantity }));
        } catch (requestError) {
            message.error(requestError.apiError?.error || 'Không thể cập nhật số lượng.');
            if (requestError.response?.status === 409) await loadCart();
        } finally {
            setBusyItemId(null);
        }
    };

    const removeItem = async item => {
        setBusyItemId(item.itemId);
        try {
            setCart(await CartService.removeItem(item.itemId));
        } catch (requestError) {
            message.error(requestError.apiError?.error || 'Không thể xóa sản phẩm khỏi giỏ.');
        } finally {
            setBusyItemId(null);
        }
    };

    const items = cart.items || [];
    const hasOutOfStockItem = items.some(item => item.quantity > item.stock);

    return (
        <main style={{ maxWidth: 1120, margin: '0 auto', padding: '24px 16px', minHeight: '70vh' }}>
            <Typography.Title level={2}>
                <ShoppingCartOutlined /> Giỏ hàng
            </Typography.Title>

            {error && (
                <Alert
                    type="error"
                    showIcon
                    message={error}
                    action={<Button onClick={loadCart}>Thử lại</Button>}
                    style={{ marginBottom: 16 }}
                />
            )}

            {loading ? (
                <div style={{ padding: 64, textAlign: 'center' }}><Spin size="large" /></div>
            ) : error && items.length === 0 ? (
                <Card><Button onClick={loadCart}>Tải lại giỏ hàng</Button></Card>
            ) : items.length === 0 ? (
                <Card><Empty description="Giỏ hàng đang trống">
                    <Button type="primary" onClick={() => navigate('/products')}>Tiếp tục mua sắm</Button>
                </Empty></Card>
            ) : (
                <div className="cart-page-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(260px, 320px)', gap: 20 }}>
                    <Card title={`${items.length} dòng sản phẩm`}>
                        {hasOutOfStockItem && (
                            <Alert
                                type="warning"
                                showIcon
                                message="Một số sản phẩm không còn đủ tồn kho. Hãy giảm số lượng hoặc xóa chúng trước khi checkout."
                                style={{ marginBottom: 16 }}
                            />
                        )}
                        {items.map(item => (
                            <div
                                key={item.itemId}
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'minmax(120px, 1fr) auto auto auto',
                                    alignItems: 'center',
                                    gap: 16,
                                    padding: '16px 0',
                                    borderBottom: '1px solid #f0f0f0',
                                }}
                            >
                                <div>
                                    <Typography.Text strong>{item.title || item.Book_Title}</Typography.Text>
                                    {item.sourceBundleId && (
                                        <div><Typography.Text type="secondary">Từ combo đã lưu</Typography.Text></div>
                                    )}
                                    <div>{formatVnd(item.priceVnd)}</div>
                                </div>
                                <Space>
                                    <Button
                                        aria-label={`Giảm số lượng ${item.title || item.Book_Title}`}
                                        icon={<MinusOutlined />}
                                        disabled={item.quantity <= 1 || busyItemId === item.itemId}
                                        onClick={() => changeQuantity(item, item.quantity - 1)}
                                    />
                                    <InputNumber value={item.quantity} min={1} controls={false} readOnly style={{ width: 56 }} />
                                    <Button
                                        aria-label={`Tăng số lượng ${item.title || item.Book_Title}`}
                                        icon={<PlusOutlined />}
                                        disabled={busyItemId === item.itemId || item.quantity >= item.stock}
                                        onClick={() => changeQuantity(item, item.quantity + 1)}
                                    />
                                </Space>
                                <Typography.Text strong>{formatVnd(item.lineTotalVnd)}</Typography.Text>
                                <Button
                                    danger
                                    aria-label={`Xóa ${item.title || item.Book_Title}`}
                                    icon={<DeleteOutlined />}
                                    loading={busyItemId === item.itemId}
                                    onClick={() => removeItem(item)}
                                />
                            </div>
                        ))}
                    </Card>

                    <Card title="Tóm tắt">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                            <span>Tạm tính</span>
                            <Typography.Text strong>{formatVnd(cart.subtotalVnd)}</Typography.Text>
                        </div>
                        <Typography.Paragraph type="secondary">
                            Giá cuối cùng và phí vận chuyển sẽ được xác nhận tại bước checkout.
                        </Typography.Paragraph>
                        <Button type="primary" size="large" block disabled={hasOutOfStockItem} onClick={() => navigate('/orders')}>
                            Tiếp tục thanh toán
                        </Button>
                        <Button block style={{ marginTop: 8 }} onClick={() => navigate('/products')}>
                            Tiếp tục mua sắm
                        </Button>
                    </Card>
                </div>
            )}
            <style>{'@media (max-width: 720px) { .cart-page-layout { grid-template-columns: 1fr !important; } }'}</style>
        </main>
    );
};

export default CartPage;
