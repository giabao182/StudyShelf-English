import { Button, Modal, Form, Input, Select, message, Popconfirm, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import React, { useCallback, useEffect, useState } from 'react';
import { WrapperHeader } from './style';
import TableComponent from '../../components/TableComponent/TableComponent';
import { useSelector, useDispatch } from 'react-redux';
import { resetUser } from '../../../redux/slide/userSlide';
import axios from 'axios';

const { Option } = Select;

const AdminUser = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingCreate, setLoadingCreate] = useState(false);
    
    const user = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const [form] = Form.useForm();

    // ==================== FETCH ALL USERS ====================
    const fetchAllUsers = useCallback(async (signal) => {
        if (!user?.access_token) { setUsers([]); setIsLoading(false); return; }
        setIsLoading(true);
        try {
            const token = user.access_token;
            
            if (!token) {
                message.error('Bạn chưa đăng nhập!');
                return;
            }

            const config = { headers: { Authorization: `Bearer ${token}` }, signal };
            const res = await axios.get(`${process.env.REACT_APP_API_URL}/users`, config);
            if (signal?.aborted) return;
            
            console.log('👥 Danh sách người dùng:', res.data);
            
            const usersWithKey = (res.data || []).map((u, index) => ({
                ...u,
                key: u.User_ID || index
            }));
            
            setUsers(usersWithKey);
        } catch (error) {
            if (signal?.aborted || axios.isCancel(error)) return;
            console.error('❌ Lỗi tải users:', error);
            
            if (error.response?.status === 401) {
                localStorage.removeItem('access_token');
                dispatch(resetUser());
                message.error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
            } else if (error.response?.status === 403) {
                message.error('Bạn không có quyền truy cập!');
            } else {
                message.error('Lỗi tải danh sách người dùng: ' + (error.response?.data?.error || error.message));
            }
        }
        finally { if (!signal?.aborted) setIsLoading(false); }
    }, [user?.access_token, dispatch]);

    useEffect(() => {
        const controller = new AbortController();
        fetchAllUsers(controller.signal);
        return () => controller.abort();
    }, [fetchAllUsers]);

    // ==================== DELETE USER ====================
    const handleDelete = async (userId) => {
        try {
            const token = user?.access_token || localStorage.getItem('access_token');
            
            if (!token) {
                message.error('Bạn chưa đăng nhập!');
                return;
            }

            await axios.delete(
                `${process.env.REACT_APP_API_URL}/users/${userId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            message.success('Xóa người dùng thành công!');
            fetchAllUsers();
        } catch (error) {
            console.error('❌ Lỗi xóa user:', error);
            
            if (error.response?.status === 403) {
                message.error('Bạn không có quyền xóa người dùng này (có thể họ có cấp bậc cao hơn)!');
            } else {
                const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Lỗi không xác định';
                message.error(`Không thể xóa: ${errorMsg}`);
            }
        }
    };

    // ==================== OPEN EDIT MODAL ====================
    const handleEdit = (record) => {
        console.log('✏️ Editing user:', record);
        setIsEditMode(true);
        setEditingUser(record);
        
        form.setFieldsValue({
            firstName: record.First_name,
            lastName: record.Last_name,
            email: record.Email,
            city: record.City,
            country: record.Country,
            status: record.Status || 'Active'
        });
        
        setIsModalOpen(true);
    };

    // ==================== TABLE COLUMNS ====================
    const columns = [
        { 
            title: 'User ID', 
            dataIndex: 'User_ID',
            width: '10%'
        },
        { 
            title: 'Username', 
            dataIndex: 'Username',
            sorter: (a, b) => (a.Username || '').localeCompare(b.Username || ''),
            width: '15%'
        },
        { 
            title: 'Họ và Tên', 
            key: 'fullname',
            render: (_, record) => `${record.First_name || ''} ${record.Last_name || ''}`.trim() || 'N/A',
            width: '20%'
        },
        { 
            title: 'Email', 
            dataIndex: 'Email',
            width: '20%'
        },
        { 
            title: 'Thành phố', 
            dataIndex: 'City',
            width: '12%',
            render: (city) => city || 'N/A'
        },
        { 
            title: 'Trạng thái', 
            dataIndex: 'Status',
            width: '10%',
            render: (status) => (
                <Tag color={status === 'Active' ? 'green' : 'red'}>
                    {status || 'Active'}
                </Tag>
            )
        },
        {
            title: 'Thao tác',
            key: 'action',
            width: '13%',
            render: (_, record) => (
                <div style={{ display: 'flex', gap: '8px' }}>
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
                        description={`Bạn có chắc muốn xóa user "${record.Username}"?`}
                        onConfirm={() => handleDelete(record.User_ID)}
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

    // ==================== CHECK DUPLICATE USERNAME/EMAIL ====================
    const checkDuplicate = (field, value) => {
        return users.some(u => 
            u[field] && 
            u[field].toLowerCase() === value.toLowerCase() &&
            (!isEditMode || u.User_ID !== editingUser?.User_ID)
        );
    };

    // ==================== CREATE / UPDATE USER ====================
    const onFinish = async (values) => {
        console.log('📝 Dữ liệu form:', values);

        if (!user?.access_token) {
            message.error('Bạn chưa đăng nhập!');
            return;
        }

        // CHECK DUPLICATE CHỈ KHI TẠO MỚI HOẶC ĐỔI USERNAME/EMAIL
        if (!isEditMode) {
            if (checkDuplicate('Username', values.username)) {
                message.error(`Username "${values.username}" đã tồn tại!`);
                return;
            }
            if (checkDuplicate('Email', values.email)) {
                message.error(`Email "${values.email}" đã tồn tại!`);
                return;
            }
        }

        setLoadingCreate(true);

        try {
            let res;
            
            if (isEditMode) {
                // UPDATE USER
                const payload = {
                    firstName: values.firstName,
                    lastName: values.lastName,
                    email: values.email,
                    city: values.city,
                    country: values.country,
                    status: values.status
                };

                res = await axios.put(
                    `${process.env.REACT_APP_API_URL}/users/${editingUser.User_ID}`,
                    payload,
                    { 
                        headers: { 
                            Authorization: `Bearer ${user.access_token}`,
                            'Content-Type': 'application/json'
                        } 
                    }
                );
                message.success('Cập nhật người dùng thành công!');
            } else {
                // CREATE USER
                const payload = {
                    username: values.username,
                    password: values.password,
                    email: values.email,
                    firstName: values.firstName,
                    lastName: values.lastName,
                    role: values.role || 'Buyer'
                };

                res = await axios.post(
                    `${process.env.REACT_APP_API_URL}/users`,
                    payload,
                    { 
                        headers: { 
                            Authorization: `Bearer ${user.access_token}`,
                            'Content-Type': 'application/json'
                        } 
                    }
                );
                message.success('Tạo người dùng thành công!');
            }

            console.log('✅ Kết quả:', res);

            setIsModalOpen(false);
            setIsEditMode(false);
            setEditingUser(null);
            form.resetFields();
            fetchAllUsers();

        } catch (error) {
            console.error('❌ Lỗi:', error);
            
            if (error.response) {
                const errorMsg = error.response.data?.error || error.response.data?.message || 'Lỗi không rõ';
                
                if (error.response.status === 403) {
                    message.error('Bạn không có quyền thực hiện thao tác này!');
                } else if (error.response.status === 409) {
                    message.error('Username hoặc Email đã tồn tại!');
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
            setLoadingCreate(false);
        }
    };

    const onFinishFailed = (errorInfo) => {
        console.log('⚠️ Form validation failed:', errorInfo);
        message.error('Vui lòng điền đầy đủ thông tin!');
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setIsEditMode(false);
        setEditingUser(null);
        form.resetFields();
    };

    return (
        <div>
            <WrapperHeader>QUẢN LÝ NGƯỜI DÙNG</WrapperHeader>
            
            <div style={{ marginTop: '10px' }}>
                <Button 
                    style={{ 
                        height: '150px', 
                        width: '150px', 
                        borderRadius: '6px', 
                        borderStyle: 'dashed' 
                    }} 
                    onClick={() => {
                        setIsEditMode(false);
                        setEditingUser(null);
                        form.resetFields();
                        setIsModalOpen(true);
                    }}
                >
                    <PlusOutlined style={{ fontSize: '60px' }} />
                </Button>
            </div>
            
            <div style={{ marginTop: '20px' }}>
                <TableComponent 
                    columns={columns} 
                    data={users} 
                    isLoading={isLoading} 
                />
            </div>

            {/* MODAL TẠO MỚI / SỬA */}
            <Modal 
                centered 
                title={isEditMode ? 'Sửa thông tin người dùng' : 'Tạo người dùng mới'}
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
                    {/* CHỈ HIỆN KHI TẠO MỚI */}
                    {!isEditMode && (
                        <>
                            <Form.Item 
                                label="Username" 
                                name="username" 
                                rules={[
                                    { required: true, message: 'Vui lòng nhập username!' },
                                    { min: 3, message: 'Username phải có ít nhất 3 ký tự!' }
                                ]}
                            >
                                <Input placeholder="Nhập username" />
                            </Form.Item>

                            <Form.Item 
                                label="Mật khẩu" 
                                name="password" 
                                rules={[
                                    { required: true, message: 'Vui lòng nhập mật khẩu!' },
                                    { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự!' }
                                ]}
                            >
                                <Input.Password placeholder="Nhập mật khẩu" />
                            </Form.Item>

                            <Form.Item 
                                label="Vai trò" 
                                name="role"
                                initialValue="Buyer"
                            >
                                <Select placeholder="Chọn vai trò">
                                    <Option value="Buyer">Buyer (Khách hàng)</Option>
                                    <Option value="Admin">Admin</Option>
                                </Select>
                            </Form.Item>
                        </>
                    )}

                    {/* CẢ TẠO MỚI VÀ SỬA ĐỀU CÓ */}
                    <Form.Item 
                        label="Email" 
                        name="email" 
                        rules={[
                            { required: true, message: 'Vui lòng nhập email!' },
                            { type: 'email', message: 'Email không hợp lệ!' }
                        ]}
                    >
                        <Input placeholder="example@email.com" />
                    </Form.Item>

                    <Form.Item 
                        label="Họ" 
                        name="firstName"
                        rules={[{ required: true, message: 'Vui lòng nhập họ!' }]}
                    >
                        <Input placeholder="Nhập họ" />
                    </Form.Item>

                    <Form.Item 
                        label="Tên" 
                        name="lastName"
                        rules={[{ required: true, message: 'Vui lòng nhập tên!' }]}
                    >
                        <Input placeholder="Nhập tên" />
                    </Form.Item>

                    {/* CHỈ HIỆN KHI SỬA */}
                    {isEditMode && (
                        <>
                            <Form.Item 
                                label="Thành phố" 
                                name="city"
                            >
                                <Input placeholder="Nhập thành phố" />
                            </Form.Item>

                            <Form.Item 
                                label="Quốc gia" 
                                name="country"
                            >
                                <Input placeholder="Nhập quốc gia" />
                            </Form.Item>

                            <Form.Item 
                                label="Trạng thái" 
                                name="status"
                            >
                                <Select placeholder="Chọn trạng thái">
                                    <Option value="Active">Active</Option>
                                    <Option value="Banned">Banned</Option>
                                </Select>
                            </Form.Item>
                        </>
                    )}
                     
                    <Form.Item wrapperCol={{ offset: 7, span: 17 }}>
                        <Button 
                            type="primary" 
                            htmlType="submit"
                            loading={loadingCreate}
                            style={{ marginRight: 8 }}
                        >
                            {loadingCreate 
                                ? (isEditMode ? 'Đang cập nhật...' : 'Đang tạo...') 
                                : (isEditMode ? 'Cập nhật' : 'Tạo người dùng')
                            }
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

export default AdminUser;
