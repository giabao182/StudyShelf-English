import React, { useCallback, useEffect, useState } from 'react';
import { Button, Form, Input, message, Modal, Table, Tag, Typography } from 'antd';
import { EditOutlined, SearchOutlined } from '@ant-design/icons';
import moment from 'moment';
import httpClient from '../../../Services/httpClient';
import { WrapperHeader } from './style';

const AdminShipping = () => {
    const [records, setRecords] = useState([]);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [selected, setSelected] = useState(null);
    const [form] = Form.useForm();

    const loadRecords = useCallback(async () => {
        setLoading(true);
        try {
            const response = await httpClient.get('/shipping');
            setRecords(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            message.error(error.apiError?.error || 'Không thể tải dữ liệu giao hàng.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadRecords(); }, [loadRecords]);

    const openEdit = record => {
        setSelected(record);
        form.setFieldsValue({
            status: record.Ship_Status,
            trackingNum: record.Tracking_num || '',
            address: record.Address || '',
            logisticPartner: record.Logistic_partner || '',
        });
    };

    const save = async values => {
        setSaving(true);
        try {
            await httpClient.put(`/admin/shipping/${encodeURIComponent(selected.Shipping_ID)}`, values);
            message.success('Đã cập nhật trạng thái và thông tin giao hàng.');
            setSelected(null);
            await loadRecords();
        } catch (error) {
            message.error(error.apiError?.error || 'Không thể cập nhật giao hàng.');
        } finally {
            setSaving(false);
        }
    };

    const columns = [
        { title: 'Mã giao hàng', dataIndex: 'Shipping_ID', width: 110 },
        { title: 'Mã đơn', dataIndex: 'Order_ID', width: 100, render: value => value ? `#${value}` : '—' },
        { title: 'Địa chỉ', dataIndex: 'Address', width: 170, ellipsis: true },
        { title: 'Đơn vị demo', dataIndex: 'Logistic_partner', width: 130, ellipsis: true },
        {
            title: 'Mã theo dõi',
            dataIndex: 'Tracking_num',
            width: 150,
            render: value => value
                ? <Typography.Text ellipsis={{ tooltip: value }} style={{ maxWidth: 130 }}>{value}</Typography.Text>
                : '—',
        },
        {
            title: 'Trạng thái giao',
            dataIndex: 'Ship_Status',
            width: 120,
            render: value => <Tag color={value === 'delivered' ? 'green' : value === 'shipping' ? 'blue' : 'gold'}>{value}</Tag>,
        },
        { title: 'Trạng thái đơn', dataIndex: 'Order_Status', width: 120, render: value => value || '—' },
        {
            title: 'Ngày giao',
            dataIndex: 'Delivery_date',
            width: 115,
            render: value => value ? moment(value).format('DD/MM/YYYY') : 'Chưa giao',
        },
        {
            title: 'Thao tác',
            width: 130,
            fixed: 'right',
            render: (_, record) => (
                <Button icon={<EditOutlined />} onClick={() => openEdit(record)}>
                    Cập nhật
                </Button>
            ),
        },
    ];

    const normalizedQuery = query.trim().replace(/^#/, '').toLowerCase();
    const filteredRecords = normalizedQuery
        ? records.filter(item =>
            String(item.Order_ID || '').toLowerCase().includes(normalizedQuery)
            || String(item.Shipping_ID || '').toLowerCase().includes(normalizedQuery)
            || String(item.Tracking_num || '').toLowerCase().includes(normalizedQuery)
            || String(item.Address || '').toLowerCase().includes(normalizedQuery)
        )
        : records;

    const canStartShipping = selected?.Order_Status === 'processing';
    const nextStatuses = selected?.Ship_Status === 'pending' && canStartShipping
        ? [{ value: 'pending', label: 'Chờ xử lý' }, { value: 'shipping', label: 'Đang giao' }]
        : selected?.Ship_Status === 'shipping'
            ? [{ value: 'shipping', label: 'Đang giao' }, { value: 'delivered', label: 'Đã giao' }]
            : [{ value: 'pending', label: 'Chờ xử lý' }];

    return (
        <section>
            <WrapperHeader>QUẢN LÝ GIAO HÀNG</WrapperHeader>
            <Typography.Paragraph type="secondary">
                Chuyển trạng thái theo thứ tự. Giao hàng chỉ bắt đầu sau khi đơn đã được xác nhận và xử lý.
            </Typography.Paragraph>
            <Input
                placeholder="Tìm theo mã đơn (ORD...), mã giao hàng (SHP...), mã theo dõi..."
                prefix={<SearchOutlined />}
                allowClear
                value={query}
                onChange={e => setQuery(e.target.value)}
                style={{ maxWidth: 460, marginBottom: 14 }}
            />
            <Table
                dataSource={filteredRecords}
                columns={columns}
                rowKey="Shipping_ID"
                loading={loading}
                pagination={{ pageSize: 10, showSizeChanger: true }}
                scroll={{ x: 'max-content' }}
            />
            <Modal
                title={`Cập nhật giao hàng #${selected?.Shipping_ID || ''}`}
                open={Boolean(selected)}
                onCancel={() => setSelected(null)}
                footer={null}
                destroyOnClose
            >
                {selected?.Ship_Status === 'pending' && !canStartShipping && (
                    <Typography.Paragraph type="warning">
                        Trước tiên hãy chuyển đơn #{selected?.Order_ID} sang trạng thái “processing”.
                    </Typography.Paragraph>
                )}
                <Form form={form} layout="vertical" onFinish={save}>
                    <Form.Item name="status" label="Trạng thái giao hàng" rules={[{ required: true }]}>
                        <select
                            disabled={selected?.Ship_Status === 'pending' && !canStartShipping}
                            style={{
                                width: '100%',
                                height: 32,
                                padding: '0 11px',
                                borderRadius: 6,
                                border: '1px solid #d9d9d9',
                                background: selected?.Ship_Status === 'pending' && !canStartShipping ? '#f5f5f5' : '#fff',
                                color: '#183C31',
                            }}
                        >
                            {nextStatuses.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    </Form.Item>
                    <Form.Item name="trackingNum" label="Mã theo dõi" rules={[{ required: true, max: 50 }]}>
                        <Input maxLength={50} />
                    </Form.Item>
                    <Form.Item name="logisticPartner" label="Đơn vị vận chuyển (demo)" rules={[{ required: true, max: 100 }]}>
                        <Input maxLength={100} />
                    </Form.Item>
                    <Form.Item name="address" label="Địa chỉ" rules={[{ required: true, max: 200 }]}>
                        <Input.TextArea rows={3} maxLength={200} />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" loading={saving}>Lưu cập nhật</Button>
                    <Button style={{ marginLeft: 8 }} onClick={() => setSelected(null)}>Đóng</Button>
                </Form>
            </Modal>
        </section>
    );
};

export default AdminShipping;
