import React, { useCallback, useEffect, useState } from 'react';
import { Table, Button, Space, Tag, message, Modal, Descriptions, Form, Select, Popconfirm } from 'antd';
import { DeleteOutlined, EyeOutlined, EditOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import axios from 'axios';
import moment from 'moment';
import { WrapperHeader } from './style';

const { Option } = Select;

const AdminOrder = () => {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderDetails, setOrderDetails] = useState([]);
    const [loadingUpdate, setLoadingUpdate] = useState(false);
    
    const user = useSelector((state) => state.user);
    const [form] = Form.useForm();

    // ==================== 1. LẤY DANH SÁCH ĐỚN HÀNG ====================
    const fetchAllOrders = useCallback(async (signal) => {
        if (!user.access_token) { setOrders([]); setIsLoading(false); return; }
        setIsLoading(true);
        try {
            const res = await axios.get(`${process.env.REACT_APP_API_URL}/orders/admin`, {
                headers: { Authorization: `Bearer ${user.access_token}` }, signal
            });
            if (signal?.aborted) return;
            console.log('📦 Danh sách đơn hàng:', res.data);
            setOrders(res.data);
        } catch (error) {
            if (signal?.aborted || axios.isCancel(error)) return;
            console.error('❌ Lỗi tải orders:', error);
            message.error("Không thể tải danh sách đơn hàng");
        }
        finally { if (!signal?.aborted) setIsLoading(false); }
    }, [user.access_token]);

    useEffect(() => {
        const controller = new AbortController();
        fetchAllOrders(controller.signal);
        return () => controller.abort();
    }, [fetchAllOrders]);

    // ==================== 2. LẤY CHI TIẾT ĐỚN HÀNG ====================
    const fetchOrderDetails = async (orderId) => {
        try {
            const res = await axios.get(
                `${process.env.REACT_APP_API_URL}/orders/${orderId}`,
                { headers: { Authorization: `Bearer ${user.access_token}` } }
            );
            console.log('📋 Chi tiết đơn hàng:', res.data);
            setOrderDetails(res.data || []);
        } catch (error) {
            console.error('❌ Lỗi tải chi tiết:', error);
            message.error('Không thể tải chi tiết đơn hàng');
            setOrderDetails([]);
        }
    };

    // ==================== 3. XEM CHI TIẾT ====================
    const handleViewDetails = async (record) => {
        setSelectedOrder(record);
        await fetchOrderDetails(record.Order_ID);
        setIsDetailModalOpen(true);
    };

    // ==================== 4. MỞ MODAL SỬA ====================
    const handleEdit = (record) => {
        setSelectedOrder(record);
        form.setFieldsValue({
            status: record.Order_Status
        });
        setIsEditModalOpen(true);
    };

    // ==================== 5. CẬP NHẬT TRẠNG THÁI ====================
    const handleUpdateStatus = async (values) => {
        setLoadingUpdate(true);
        try {
            await axios.put(
                `${process.env.REACT_APP_API_URL}/orders/${selectedOrder.Order_ID}`,
                { status: values.status },
                { headers: { Authorization: `Bearer ${user.access_token}` } }
            );

            message.success('Cập nhật trạng thái đơn hàng thành công!');
            setIsEditModalOpen(false);
            form.resetFields();
            fetchAllOrders();
        } catch (error) {
            console.error('❌ Lỗi cập nhật:', error);
            const errorMsg = error.response?.data?.error || 'Lỗi không xác định';
            message.error(`Không thể cập nhật: ${errorMsg}`);
        } finally {
            setLoadingUpdate(false);
        }
    };

    // ==================== 6. XÓA ĐỚN HÀNG ====================
    const handleDelete = async (id) => {
        try {
            await axios.delete(`${process.env.REACT_APP_API_URL}/orders/${id}`, {
                headers: { Authorization: `Bearer ${user.access_token}` }
            });
            message.success('Đã xóa đơn hàng thành công!');
            fetchAllOrders();
        } catch (error) {
            console.error('❌ Lỗi xóa đơn hàng:', error);
            const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Lỗi không xác định';
            message.error(`Không thể xóa: ${errorMsg}`);
        }
    };

    // ==================== 7. CẤU HÌNH CỘT ====================
    const columns = [
        { 
            title: 'Mã đơn', 
            dataIndex: 'Order_ID', 
            render: text => <b>{text}</b>,
            width: '8%'
        },
        { 
            title: 'Khách hàng', 
            dataIndex: 'Customer_Name',
            width: '15%'
        },
        { 
            title: 'Ngày đặt', 
            dataIndex: 'Order_date', 
            render: date => moment(date).format('DD/MM/YYYY HH:mm'),
            width: '13%'
        },
        { 
            title: 'Tổng tiền', 
            dataIndex: 'Total_Paid', 
            render: price => price ? (
                <span style={{color:'red', fontWeight:'bold'}}>
                    {Number(price).toLocaleString('vi-VN')} đ
                </span>
            ) : <span style={{color:'gray'}}>Chưa TT</span>,
            width: '12%'
        },
        { 
            title: 'Thanh toán', 
            dataIndex: 'Pay_Status', 
            render: status => status === 'success' ? 
                <Tag color="green">Đã trả</Tag> : 
                <Tag color="orange">Chờ/Lỗi</Tag>,
            width: '11%'
        },
        {
            title: 'Trạng thái đơn', 
            dataIndex: 'Order_Status',
            render: status => {
                const statusConfig = {
                    'pending': { color: 'orange', text: 'CHỜ XỬ LÝ' },
                    'confirmed': { color: 'blue', text: 'ĐÃ XÁC NHẬN' },
                    'delivered': { color: 'green', text: 'ĐÃ GIAO' },
                    'canceled': { color: 'red', text: 'ĐÃ HỦY' },
                    'cancelled': { color: 'red', text: 'ĐÃ HỦY' }
                };
                const config = statusConfig[status?.toLowerCase()] || { color: 'default', text: status };
                return <Tag color={config.color}>{config.text}</Tag>;
            },
            width: '12%',
            filters: [
                { text: 'Chờ xử lý', value: 'pending' },
                { text: 'Đã xác nhận', value: 'confirmed' },
                { text: 'Đã giao', value: 'delivered' },
                { text: 'Đã hủy', value: 'canceled' }
            ],
            onFilter: (value, record) => record.Order_Status?.toLowerCase() === value
        },
        {
            title: 'Hành động',
            width: '19%',
            render: (_, record) => (
                <Space size="small">
                    <Button 
                        type="default"
                        icon={<EyeOutlined />} 
                        onClick={() => handleViewDetails(record)}
                        size="small"
                    >
                        Chi tiết
                    </Button>
                    <Button 
                        type="primary"
                        icon={<EditOutlined />} 
                        onClick={() => handleEdit(record)}
                        size="small"
                        disabled={record.Order_Status === 'delivered' || record.Order_Status === 'canceled'}
                    >
                        Sửa
                    </Button>
                    
                    <Popconfirm
                        title="Xác nhận xóa"
                        description={`Bạn có chắc muốn xóa đơn hàng #${record.Order_ID}?`}
                        onConfirm={() => handleDelete(record.Order_ID)}
                        okText="Xóa"
                        cancelText="Hủy"
                        okButtonProps={{ danger: true }}
                    >
                        <Button 
                            danger 
                            icon={<DeleteOutlined />} 
                            size="small"
                        >
                            Xóa
                        </Button>
                    </Popconfirm>
                </Space>
            )
        }
    ];

    // ==================== CỘT CHI TIẾT SẢN PHẨM ====================
    const detailColumns = [
        {
            title: 'Product ID',
            dataIndex: 'Product_ID',
            width: '12%'
        },
        {
            title: 'Tên sản phẩm',
            dataIndex: 'Product_Name',
            width: '35%'
        },
        {
            title: 'Số lượng',
            dataIndex: 'Quantity',
            width: '12%',
            align: 'center'
        },
        {
            title: 'Đơn giá',
            dataIndex: 'Price',
            width: '18%',
            render: (price) => `${Number(price || 0).toLocaleString('vi-VN')} đ`
        },
        {
            title: 'Tổng',
            width: '23%',
            render: (_, record) => {
                const total = (record.Quantity || 0) * (record.Price || 0);
                return <b style={{color:'red'}}>{total.toLocaleString('vi-VN')} đ</b>;
            }
        }
    ];

    return (
        <div>
            <WrapperHeader>QUẢN LÝ ĐỚN HÀNG</WrapperHeader>
            <div style={{ marginTop: '20px' }}>
                <Table 
                    dataSource={orders} 
                    columns={columns} 
                    loading={isLoading} 
                    rowKey="Order_ID"
                    pagination={{ 
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `Tổng ${total} đơn hàng`
                    }}
                    bordered
                />
            </div>

            {/* ==================== MODAL CHI TIẾT ==================== */}
            <Modal
                title={<span style={{fontSize:'18px', fontWeight:'bold'}}>
                    📦 Chi tiết đơn hàng #{selectedOrder?.Order_ID}
                </span>}
                open={isDetailModalOpen}
                onCancel={() => setIsDetailModalOpen(false)}
                footer={[
                    <Button key="close" type="primary" onClick={() => setIsDetailModalOpen(false)}>
                        Đóng
                    </Button>
                ]}
                width={950}
            >
                {selectedOrder && (
                    <>
                        <Descriptions bordered column={2} size="small" style={{marginBottom: 20}}>
                            <Descriptions.Item label="Mã đơn hàng">
                                <b>{selectedOrder.Order_ID}</b>
                            </Descriptions.Item>
                            <Descriptions.Item label="Khách hàng">
                                {selectedOrder.Customer_Name}
                            </Descriptions.Item>
                            <Descriptions.Item label="Ngày đặt">
                                {moment(selectedOrder.Order_date).format('DD/MM/YYYY HH:mm')}
                            </Descriptions.Item>
                            <Descriptions.Item label="Trạng thái đơn">
                                <Tag color={
                                    selectedOrder.Order_Status === 'confirmed' ? 'blue' : 
                                    selectedOrder.Order_Status === 'delivered' ? 'green' :
                                    selectedOrder.Order_Status === 'canceled' ? 'red' : 'orange'
                                }>
                                    {selectedOrder.Order_Status?.toUpperCase()}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Trạng thái thanh toán">
                                <Tag color={selectedOrder.Pay_Status === 'success' ? 'green' : 'orange'}>
                                    {selectedOrder.Pay_Status === 'success' ? 'ĐÃ THANH TOÁN' : 'CHƯA/LỖI'}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Tổng tiền">
                                <b style={{color:'red', fontSize:'16px'}}>
                                    {Number(selectedOrder.Total_Paid || 0).toLocaleString('vi-VN')} đ
                                </b>
                            </Descriptions.Item>
                            <Descriptions.Item label="Địa chỉ giao hàng" span={2}>
                                {selectedOrder.Shipping_Address || 'Chưa có thông tin'}
                            </Descriptions.Item>
                        </Descriptions>

                        <div>
                            <h3 style={{marginBottom: 10}}>📋 Sản phẩm trong đơn hàng:</h3>
                            <Table
                                columns={detailColumns}
                                dataSource={orderDetails}
                                pagination={false}
                                size="small"
                                bordered
                                rowKey="Product_ID"
                                locale={{ emptyText: 'Không có sản phẩm' }}
                            />
                        </div>
                    </>
                )}
            </Modal>

            {/* ==================== MODAL SỬA TRẠNG THÁI ==================== */}
            <Modal
                title={`✏️ Cập nhật trạng thái đơn hàng #${selectedOrder?.Order_ID}`}
                open={isEditModalOpen}
                onCancel={() => {
                    setIsEditModalOpen(false);
                    form.resetFields();
                }}
                footer={null}
                width={500}
            >
                <Form
                    form={form}
                    onFinish={handleUpdateStatus}
                    layout="vertical"
                >
                    <Form.Item
                        label="Trạng thái mới"
                        name="status"
                        rules={[{ required: true, message: 'Vui lòng chọn trạng thái!' }]}
                    >
                        <Select placeholder="Chọn trạng thái mới" size="large">
                            <Option value="pending">⏳ Pending (Chờ xử lý)</Option>
                            <Option value="confirmed">✅ Confirmed (Đã xác nhận)</Option>
                            <Option value="processing">🛠️ Processing (Đang xử lý)</Option>
                            <Option value="shipping">🚚 Shipping (Đang giao)</Option>
                            <Option value="delivered">📦 Delivered (Đã giao)</Option>
                            <Option value="canceled">❌ Canceled (Đã hủy)</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item style={{marginBottom: 0}}>
                        <Space>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loadingUpdate}
                            >
                                {loadingUpdate ? 'Đang cập nhật...' : 'Cập nhật'}
                            </Button>
                            <Button onClick={() => {
                                setIsEditModalOpen(false);
                                form.resetFields();
                            }}>
                                Hủy
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default AdminOrder;
