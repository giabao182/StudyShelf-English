import React, { useCallback, useEffect, useState } from 'react';
import { Button, Descriptions, Input, message, Modal, Space, Table, Tag, Typography } from 'antd';
import { EyeOutlined, SearchOutlined } from '@ant-design/icons';
import moment from 'moment';
import httpClient from '../../../Services/httpClient';
import { WrapperHeader } from './style';

const NEXT_STATUSES = {
    pending: ['confirmed', 'canceled'],
    confirmed: ['processing', 'canceled'],
    processing: ['canceled'],
    shipping: [],
    delivered: [],
    canceled: [],
};
const PAYMENT_STATUS_LABELS = {
    pending: 'Chờ thanh toán',
    success: 'Đã thanh toán',
    failed: 'Thất bại',
    canceled: 'Đã hủy',
};
const formatVnd = amount => `${Number(amount || 0).toLocaleString('vi-VN')} đ`;

const AdminOrder = () => {
    const [orders, setOrders] = useState([]);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [busyOrderId, setBusyOrderId] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [detail, setDetail] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);

    const loadOrders = useCallback(async () => {
        setLoading(true);
        try {
            const response = await httpClient.get('/orders/admin');
            setOrders(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            message.error(error.apiError?.error || 'Không thể tải danh sách đơn hàng.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadOrders(); }, [loadOrders]);

    const viewOrder = async record => {
        setSelectedOrder(record);
        setDetail(null);
        setDetailLoading(true);
        try {
            const response = await httpClient.get(`/orders/admin/${encodeURIComponent(record.Order_ID)}`);
            setDetail(response.data);
        } catch (error) {
            message.error(error.apiError?.error || 'Không thể tải chi tiết đơn hàng.');
        } finally {
            setDetailLoading(false);
        }
    };

    const updateStatus = async (record, status) => {
        const runUpdate = async () => {
            setBusyOrderId(record.Order_ID);
            try {
                await httpClient.put(`/orders/${encodeURIComponent(record.Order_ID)}`, { status });
                message.success(`Đã cập nhật trạng thái đơn #${record.Order_ID}.`);
                await loadOrders();
            } catch (error) {
                message.error(error.apiError?.error || 'Không thể cập nhật trạng thái đơn hàng.');
            } finally {
                setBusyOrderId(null);
            }
        };
        if (status === 'canceled') {
            Modal.confirm({
                title: `Hủy đơn #${record.Order_ID}?`,
                content: 'Đơn đã thanh toán không thể hủy nếu chưa có quy trình hoàn tiền.',
                okText: 'Hủy đơn',
                cancelText: 'Quay lại',
                okButtonProps: { danger: true },
                onOk: runUpdate,
            });
        } else {
            await runUpdate();
        }
    };

    const columns = [
        { title: 'Mã đơn', dataIndex: 'Order_ID', render: value => <strong>#{value}</strong> },
        { title: 'Khách hàng', dataIndex: 'Customer_Name', render: value => value || '—' },
        {
            title: 'Ngày đặt',
            dataIndex: 'Order_date',
            render: value => value ? moment(value).format('DD/MM/YYYY HH:mm') : '—',
        },
        {
            title: 'Tổng tiền',
            dataIndex: 'Total_Vnd',
            render: value => <strong>{formatVnd(value ?? 0)}</strong>,
        },
        {
            title: 'Thanh toán',
            dataIndex: 'Pay_Status',
            render: (value, record) => {
                const effective = record.Order_Status === 'delivered' && value !== 'failed' && value !== 'canceled'
                    ? 'success'
                    : (value || (record.Order_Status === 'canceled' ? 'canceled' : 'pending'));
                return (
                    <Tag color={effective === 'success' ? 'green' : effective === 'failed' || effective === 'canceled' ? 'red' : 'gold'}>
                        {PAYMENT_STATUS_LABELS[effective] || 'Chờ thanh toán'}
                    </Tag>
                );
            },
        },
        {
            title: 'Trạng thái đơn',
            dataIndex: 'Order_Status',
            render: value => <Tag color={value === 'canceled' ? 'red' : value === 'delivered' ? 'green' : 'blue'}>{value}</Tag>,
        },
        {
            title: 'Thao tác',
            render: (_, record) => (
                <Space wrap>
                    <Button icon={<EyeOutlined />} onClick={() => viewOrder(record)}>Chi tiết</Button>
                    {(NEXT_STATUSES[record.Order_Status] || []).length > 0 && (
                        <select
                            aria-label={`Cập nhật trạng thái đơn #${record.Order_ID}`}
                            value=""
                            disabled={busyOrderId === record.Order_ID}
                            onChange={e => {
                                const next = e.target.value;
                                if (next) updateStatus(record, next);
                            }}
                            style={{
                                minWidth: 140,
                                height: 32,
                                padding: '0 10px',
                                borderRadius: 6,
                                border: '1px solid #d4ddd2',
                                background: '#fff',
                                color: '#183C31',
                                fontWeight: 500,
                                cursor: 'pointer',
                            }}
                        >
                            <option value="">{busyOrderId === record.Order_ID ? 'Đang lưu...' : 'Cập nhật'}</option>
                            {NEXT_STATUSES[record.Order_Status].map(status => (
                                <option key={status} value={status}>
                                    {status === 'canceled' ? 'Hủy đơn' : status}
                                </option>
                            ))}
                        </select>
                    )}
                </Space>
            ),
        },
    ];

    const detailColumns = [
        { title: 'Sách', dataIndex: 'Title', render: (value, item) => value || item.Book_ID },
        { title: 'Số lượng', dataIndex: 'Quantity' },
        { title: 'Đơn giá snapshot', dataIndex: 'Price', render: formatVnd },
        { title: 'Thành tiền', dataIndex: 'Subtotal', render: formatVnd },
        {
            title: 'Nguồn',
            dataIndex: 'source_bundle_id',
            render: value => value ? <Tag>Combo</Tag> : <Tag>Sách lẻ</Tag>,
        },
    ];

    const normalizedQuery = query.trim().replace(/^#/, '').toLowerCase();
    const filteredOrders = normalizedQuery
        ? orders.filter(item =>
            String(item.Order_ID || '').toLowerCase().includes(normalizedQuery)
            || String(item.Customer_Name || '').toLowerCase().includes(normalizedQuery)
        )
        : orders;

    return (
        <section>
            <WrapperHeader>QUẢN LÝ ĐƠN HÀNG</WrapperHeader>
            <Typography.Paragraph type="secondary">
                Trạng thái đơn, thanh toán và giao hàng được quản lý riêng. Đơn hàng được giữ lại; hãy hủy thay vì xóa.
            </Typography.Paragraph>
            <Input
                placeholder="Tìm theo mã đơn (ORD...) hoặc tên khách hàng..."
                prefix={<SearchOutlined />}
                allowClear
                value={query}
                onChange={e => setQuery(e.target.value)}
                style={{ maxWidth: 420, marginBottom: 14 }}
            />
            <Table
                dataSource={filteredOrders}
                columns={columns}
                loading={loading}
                rowKey="Order_ID"
                pagination={{ pageSize: 10, showSizeChanger: true }}
                scroll={{ x: 'max-content' }}
            />
            <Modal
                title={`Chi tiết đơn hàng #${selectedOrder?.Order_ID || ''}`}
                open={Boolean(selectedOrder)}
                onCancel={() => { setSelectedOrder(null); setDetail(null); }}
                footer={<Button onClick={() => { setSelectedOrder(null); setDetail(null); }}>Đóng</Button>}
                width={900}
                centered
                styles={{ body: { maxHeight: '72vh', overflowY: 'auto' } }}
            >
                {detailLoading ? <div>Đang tải...</div> : detail && (
                    <>
                        <Descriptions bordered column={{ xs: 1, sm: 2 }} size="small" style={{ marginBottom: 16 }}>
                            <Descriptions.Item label="Khách hàng">{selectedOrder?.Customer_Name || detail.order.Buyer_ID}</Descriptions.Item>
                            <Descriptions.Item label="Đơn">{detail.order.Status}</Descriptions.Item>
                            <Descriptions.Item label="Thanh toán">
                                {detail.order.Pay_Status || 'pending'} · {detail.order.Payment_method || '—'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Giao hàng">{detail.order.Ship_Status || 'Chưa giao'}</Descriptions.Item>
                            <Descriptions.Item label="Địa chỉ" span={2}>{detail.order.Shipping_Address || '—'}</Descriptions.Item>
                            <Descriptions.Item label="Tạm tính">{formatVnd(detail.order.Subtotal_Vnd)}</Descriptions.Item>
                            <Descriptions.Item label="Giảm giá">{formatVnd(detail.order.Discount_Vnd)}</Descriptions.Item>
                            <Descriptions.Item label="Phí giao hàng">{formatVnd(detail.order.Shipping_Fee_Vnd)}</Descriptions.Item>
                            <Descriptions.Item label="Tổng tiền"><strong>{formatVnd(detail.order.Total_Vnd)}</strong></Descriptions.Item>
                        </Descriptions>
                        <Table
                            dataSource={detail.items}
                            columns={detailColumns}
                            rowKey="Order_detail_ID"
                            pagination={false}
                            size="small"
                            scroll={{ x: 600 }}
                        />
                    </>
                )}
            </Modal>
        </section>
    );
};

export default AdminOrder;
