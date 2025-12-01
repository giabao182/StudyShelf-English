import React, { useEffect, useState } from 'react';
import { Button, Input, List, message, Modal } from 'antd';
import { DeleteOutlined, PlusOutlined, PhoneOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useSelector } from 'react-redux';

const MyPhonePage = () => {
    const user = useSelector((state) => state.user);
    const [phones, setPhones] = useState([]);
    const [newPhone, setNewPhone] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    // 1. Lấy danh sách SĐT
    const fetchPhones = async () => {
        try {
            const res = await axios.get(`${process.env.REACT_APP_API_URL}/profile/phones`, {
                headers: { Authorization: `Bearer ${user.access_token}` }
            });
            setPhones(res.data); // API trả về mảng ['090...', '091...']
        } catch (error) {
            console.error("Lỗi tải SĐT", error);
        }
    };

    useEffect(() => {
        if (user?.access_token) fetchPhones();
    }, [user]);

    // 2. Hàm Thêm SĐT Mới
    const handleAddPhone = async () => {
        if (!newPhone) return;
        try {
            await axios.post(`${process.env.REACT_APP_API_URL}/profile/phones`, 
                { phoneNumber: newPhone },
                { headers: { Authorization: `Bearer ${user.access_token}` } }
            );
            message.success("Thêm số thành công!");
            setNewPhone('');
            setIsModalOpen(false);
            fetchPhones(); // Tải lại danh sách
        } catch (error) {
            message.error(error.response?.data?.error || "Lỗi thêm số điện thoại");
        }
    };

    // 3. Hàm Xóa SĐT
    const handleDelete = async (phoneNumber) => {
        if (!window.confirm(`Bạn chắc chắn muốn xóa số ${phoneNumber}?`)) return;
        try {
            await axios.delete(`${process.env.REACT_APP_API_URL}/profile/phones/${phoneNumber}`, {
                headers: { Authorization: `Bearer ${user.access_token}` }
            });
            message.success("Xóa thành công!");
            fetchPhones(); // Tải lại danh sách
        } catch (error) {
            message.error("Lỗi xóa số điện thoại");
        }
    };

    return (
        <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2><PhoneOutlined /> Danh bạ của tôi</h2>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>
                    Thêm số mới
                </Button>
            </div>

            <List
                bordered
                dataSource={phones}
                renderItem={(phone) => (
                    <List.Item
                        actions={[
                            <Button 
                                type="text" 
                                danger 
                                icon={<DeleteOutlined />} 
                                onClick={() => handleDelete(phone)}
                            >
                                Xóa
                            </Button>
                        ]}
                    >
                        <span style={{ fontWeight: '500', fontSize: '16px' }}>{phone}</span>
                    </List.Item>
                )}
            />

            {/* Modal nhập SĐT mới */}
            <Modal title="Thêm Số Điện Thoại" open={isModalOpen} onOk={handleAddPhone} onCancel={() => setIsModalOpen(false)}>
                <Input 
                    placeholder="Nhập số điện thoại (VD: 0901234567)" 
                    value={newPhone} 
                    onChange={(e) => setNewPhone(e.target.value)} 
                />
            </Modal>
        </div>
    );
};

export default MyPhonePage;