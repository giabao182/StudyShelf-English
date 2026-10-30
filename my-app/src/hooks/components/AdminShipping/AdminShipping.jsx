import React, { useCallback, useEffect, useState } from 'react';
import { Table, Button, Tag, message, Modal, Form, Input, Select, Popconfirm } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import axios from 'axios';
import moment from 'moment';
import { WrapperHeader } from './style';

const { Option } = Select;

const AdminShipping = () => {
    const [shippingRecords, setShippingRecords] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);
    const [loadingUpdate, setLoadingUpdate] = useState(false);
    
    const user = useSelector((state) => state.user);
    const [form] = Form.useForm();

    // ==================== 1. LẤY TẤT CẢ BẢN GHI VẬN CHUYỂN ====================
    const fetchAllShippingRecords = useCallback(async (signal) => {
        if (!user?.access_token) { setShippingRecords([]); setIsLoading(false); return; }
        setIsLoading(true);
        try {
            const token = user.access_token;
            
            if (!token) {
                message.error('Bạn chưa đăng nhập!');
                return;
            }

            const config = { headers: { Authorization: `Bearer ${token}` }, signal };
            const res = await axios.get(`${process.env.REACT_APP_API_URL}/shipping`, config);
            if (signal?.aborted) return;
            
            console.log('🚚 Danh sách vận chuyển:', res.data);
            
            const recordsWithKey = (res.data || []).map((record) => ({
                ...record,
                key: record.Shipping_ID
            }));
            
            setShippingRecords(recordsWithKey);
        } catch (error) {
            if (signal?.aborted || axios.isCancel(error)) return;
            console.error('❌ Lỗi tải shipping:', error);
            message.error('Lỗi tải danh sách vận chuyển: ' + (error.response?.data?.error || error.message));
        }
        finally { if (!signal?.aborted) setIsLoading(false); }
    }, [user?.access_token]);

    useEffect(() => {
        const controller = new AbortController();
        fetchAllShippingRecords(controller.signal);
        return () => controller.abort();
    }, [fetchAllShippingRecords]);

    // ==================== 2. XÓA BẢN GHI VẬN CHUYỂN ====================
    const handleDelete = async (shippingId) => {
        try {
            const token = user?.access_token || localStorage.getItem('access_token');
            
            if (!token) {
                message.error('Bạn chưa đăng nhập!');
                return;
            }

            await axios.delete(
                `${process.env.REACT_APP_API_URL}/admin/shipping/${shippingId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            message.success('Xóa bản ghi vận chuyển thành công!');
            fetchAllShippingRecords();
        } catch (error) {
            console.error('❌ Lỗi xóa shipping:', error);
            const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Lỗi không xác định';
            message.error(`Không thể xóa: ${errorMsg}`);
        }
    };

    // ==================== 3. MỞ MODAL SỬA ====================
    const handleEdit = (record) => {
        console.log('✏️ Editing shipping:', record);
        setEditingRecord(record);
        
        form.setFieldsValue({
            address: record.Address,
            trackingNum: record.Tracking_num,
            logisticPartner: record.Logistic_partner,
            shipStatus: record.Ship_Status
        });
        
        setIsModalOpen(true);
    };

    // ==================== 4. CẬP NHẬT BẢN GHI ====================
    const onFinish = async (values) => {
        console.log('📝 Dữ liệu form:', values);

        if (!user?.access_token) {
            message.error('Bạn chưa đăng nhập!');
            return;
        }

        setLoadingUpdate(true);

        try {
            // Gửi payload với key đúng như backend expect
            const payload = {
                status: values.shipStatus,
                trackingNum: values.trackingNum,
                address: values.address,
                logisticPartner: values.logisticPartner
            };

            const res = await axios.put(
                `${process.env.REACT_APP_API_URL}/admin/shipping/${editingRecord.Shipping_ID}`,
                payload,
                { 
                    headers: { 
                        Authorization: `Bearer ${user.access_token}`,
                        'Content-Type': 'application/json'
                    } 
                }
            );

            console.log('✅ Kết quả:', res);
            message.success('Cập nhật bản ghi vận chuyển thành công!');

            setIsModalOpen(false);
            setEditingRecord(null);
            form.resetFields();
            fetchAllShippingRecords();

        } catch (error) {
            console.error('❌ Lỗi:', error);
            
            if (error.response) {
                const errorMsg = error.response.data?.error || error.response.data?.message || 'Lỗi không rõ';
                
                if (error.response.status === 409) {
                    message.error('Mã theo dõi (Tracking Number) đã tồn tại!');
                } else if (error.response.status === 400) {
                    message.error(errorMsg);
                } else {
                    message.error(`Lỗi: ${errorMsg}`);
                }
                
                console.log('📋 Chi tiết lỗi:', error.response.data);
            } else if (error.request) {
                message.error('Không kết nối được server!');
            } else {
                message.error(`Lỗi: ${error.message}`);
            }
        } finally {
            setLoadingUpdate(false);
        }
    };

    const onFinishFailed = (errorInfo) => {
        console.log('⚠️ Form validation failed:', errorInfo);
        message.error('Vui lòng điền đầy đủ thông tin!');
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setEditingRecord(null);
        form.resetFields();
    };

    // ==================== 5. MÀU TRẠNG THÁI ====================
    const getStatusColor = (status) => {
        const colors = {
            'pending': 'orange',
            'shipping': 'blue',
            'delivered': 'green',
            'returned': 'red'
        };
        return colors[status?.toLowerCase()] || 'default';
    };

    const getStatusText = (status) => {
        const texts = {
            'pending': 'CHỜ XỬ LÝ',
            'shipping': 'ĐANG VẬN CHUYỂN',
            'delivered': 'ĐÃ GIAO',
            'returned': 'HOÀN TRẢ'
        };
        return texts[status?.toLowerCase()] || status?.toUpperCase();
    };

    // ==================== 6. CẤU HÌNH CỘT ====================
    const columns = [
        { 
            title: 'Shipping ID', 
            dataIndex: 'Shipping_ID',
            width: '10%',
            sorter: (a, b) => (a.Shipping_ID || 0) - (b.Shipping_ID || 0),
            defaultSortOrder: 'descend'
        },
        { 
            title: 'Địa chỉ giao hàng', 
            dataIndex: 'Address',
            width: '25%',
            render: (address) => address || 'N/A',
            sorter: (a, b) => (a.Address || '').localeCompare(b.Address || '')
        },
        { 
            title: 'Đơn vị vận chuyển', 
            dataIndex: 'Logistic_partner',
            width: '15%',
            sorter: (a, b) => (a.Logistic_partner || '').localeCompare(b.Logistic_partner || '')
        },
        { 
            title: 'Mã theo dõi', 
            dataIndex: 'Tracking_num',
            width: '15%',
            render: (trackingNum) => <code>{trackingNum}</code>,
            sorter: (a, b) => (a.Tracking_num || '').localeCompare(b.Tracking_num || '')
        },
        { 
            title: 'Trạng thái', 
            dataIndex: 'Ship_Status',
            width: '13%',
            render: (status) => (
                <Tag color={getStatusColor(status)}>
                    {getStatusText(status)}
                </Tag>
            ),
            filters: [
                { text: 'Chờ xử lý', value: 'pending' },
                { text: 'Đang vận chuyển', value: 'shipping' },
                { text: 'Đã giao', value: 'delivered' },
                { text: 'Hoàn trả', value: 'returned' }
            ],
            onFilter: (value, record) => {
                const status = record.Ship_Status?.toLowerCase();
                return status === value;
            }
        },
        { 
            title: 'Ngày giao', 
            dataIndex: 'Delivery_date',
            width: '12%',
            render: (date) => date ? moment(date).format('DD/MM/YYYY HH:mm') : 'Chưa giao',
            sorter: (a, b) => {
                const dateA = a.Delivery_date ? new Date(a.Delivery_date).getTime() : 0;
                const dateB = b.Delivery_date ? new Date(b.Delivery_date).getTime() : 0;
                return dateA - dateB;
            }
        },
        {
            title: 'Thao tác',
            key: 'action',
            width: '10%',
            fixed: 'right',
            render: (_, record) => (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <Button
                        type="primary"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                        size="small"
                    >
                        Sửa
                    </Button>

                    <Popconfirm
                        title="Xác nhận xóa"
                        description={`Bạn có chắc muốn xóa bản ghi #${record.Shipping_ID}?`}
                        onConfirm={() => handleDelete(record.Shipping_ID)}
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
                </div>
            )
        }
    ];

    return (
        <div>
            <WrapperHeader>QUẢN LÝ VẬN CHUYỂN</WrapperHeader>
            
            <div style={{ marginTop: '20px' }}>
                <Table 
                    dataSource={shippingRecords} 
                    columns={columns} 
                    loading={isLoading} 
                    rowKey="Shipping_ID"
                    pagination={{ 
                        pageSize: 10,
                        showSizeChanger: true,
                        pageSizeOptions: ['10', '20', '50', '100'],
                        showTotal: (total) => `Tổng ${total} bản ghi`
                    }}
                    bordered
                    scroll={{ x: 1200 }}
                />
            </div>

            {/* MODAL SỬA */}
            <Modal 
                centered 
                title="Sửa thông tin vận chuyển"
                open={isModalOpen} 
                onCancel={handleModalClose}
                footer={null} 
                width={700}
            >
                <Form 
                    form={form} 
                    onFinish={onFinish}
                    onFinishFailed={onFinishFailed}
                    labelAlign="left" 
                    labelCol={{ span: 7 }} 
                    wrapperCol={{ span: 17 }}
                >
                    <Form.Item 
                        label="Địa chỉ giao hàng" 
                        name="address" 
                        rules={[
                            { required: true, message: 'Vui lòng nhập địa chỉ!' }
                        ]}
                    >
                        <Input.TextArea 
                            placeholder="Nhập địa chỉ giao hàng đầy đủ" 
                            rows={3}
                        />
                    </Form.Item>

                    <Form.Item 
                        label="Mã theo dõi" 
                        name="trackingNum" 
                        rules={[
                            { required: true, message: 'Vui lòng nhập mã theo dõi!' }
                        ]}
                    >
                        <Input placeholder="VD: VN123456789" />
                    </Form.Item>

                    <Form.Item 
                        label="Đơn vị vận chuyển" 
                        name="logisticPartner"
                        rules={[
                            { required: true, message: 'Vui lòng nhập đơn vị vận chuyển!' }
                        ]}
                    >
                        <Input placeholder="VD: Giao Hàng Nhanh, J&T Express" />
                    </Form.Item>

                    <Form.Item 
                        label="Trạng thái" 
                        name="shipStatus"
                        rules={[
                            { required: true, message: 'Vui lòng chọn trạng thái!' }
                        ]}
                    >
                        <Select placeholder="Chọn trạng thái">
                            <Option value="pending">⏳ Chờ xử lý</Option>
                            <Option value="shipping">🚚 Đang vận chuyển</Option>
                            <Option value="delivered">✅ Đã giao</Option>
                            <Option value="returned">↩️ Hoàn trả</Option>
                        </Select>
                    </Form.Item>
                     
                    <Form.Item wrapperCol={{ offset: 7, span: 17 }}>
                        <Button 
                            type="primary" 
                            htmlType="submit"
                            loading={loadingUpdate}
                            style={{ marginRight: 8 }}
                        >
                            {loadingUpdate ? 'Đang cập nhật...' : 'Cập nhật'}
                        </Button>
                        <Button onClick={handleModalClose}>
                            Hủy
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default AdminShipping;
