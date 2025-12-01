import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Modal, Form, Input, message, Popconfirm, Empty, Spin, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, BookOutlined, HeartFilled } from '@ant-design/icons';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

const WishlistPage = () => {
  const [wishlists, setWishlists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingWishlist, setEditingWishlist] = useState(null);
  const [form] = Form.useForm();
  
  const user = useSelector((state) => state.user);
  const navigate = useNavigate();

  // Fetch all wishlists
  const fetchWishlists = async () => {
    if (!user?.access_token) {
      message.warning('Vui lòng đăng nhập!');
      navigate('/sign-in');
      return;
    }

    try {
      setLoading(true);
      const res = await axios.get(
        `${process.env.REACT_APP_API_URL}/wishlist`,
        { headers: { Authorization: `Bearer ${user.access_token}` }}
      );
      setWishlists(res.data);
    } catch (error) {
      console.error('Error fetching wishlists:', error);
      message.error('Lỗi khi tải danh sách wishlist');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlists();
  }, [user?.access_token]);

  // Create new wishlist
  const handleCreateWishlist = async (values) => {
    try {
      await axios.post(
        `${process.env.REACT_APP_API_URL}/wishlist/new`,
        values,
        { headers: { Authorization: `Bearer ${user.access_token}` }}
      );
      message.success('Tạo wishlist thành công!');
      setIsModalVisible(false);
      form.resetFields();
      fetchWishlists();
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Lỗi khi tạo wishlist';
      message.error(errorMsg);
    }
  };

  // Update wishlist
  const handleUpdateWishlist = async (values) => {
    try {
      await axios.put(
        `${process.env.REACT_APP_API_URL}/wishlist/${editingWishlist.Wishlist_ID}`,
        values,
        { headers: { Authorization: `Bearer ${user.access_token}` }}
      );
      message.success('Cập nhật wishlist thành công!');
      setIsModalVisible(false);
      setEditingWishlist(null);
      form.resetFields();
      fetchWishlists();
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Lỗi khi cập nhật wishlist';
      message.error(errorMsg);
    }
  };

  // Delete wishlist
  const handleDeleteWishlist = async (wishlistId) => {
    try {
      await axios.delete(
        `${process.env.REACT_APP_API_URL}/wishlist/${wishlistId}`,
        { headers: { Authorization: `Bearer ${user.access_token}` }}
      );
      message.success('Xóa wishlist thành công!');
      fetchWishlists();
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Lỗi khi xóa wishlist';
      message.error(errorMsg);
    }
  };

  // Remove book from wishlist
  const handleRemoveBook = async (wishlistId, bookId) => {
    try {
      await axios.delete(
        `${process.env.REACT_APP_API_URL}/wishlist/${wishlistId}/book/${bookId}`,
        { headers: { Authorization: `Bearer ${user.access_token}` }}
      );
      message.success('Đã xóa sách khỏi wishlist!');
      fetchWishlists();
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Lỗi khi xóa sách';
      message.error(errorMsg);
    }
  };

  // Open modal for create
  const showCreateModal = () => {
    setEditingWishlist(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  // Open modal for edit
  const showEditModal = (wishlist) => {
    setEditingWishlist(wishlist);
    form.setFieldsValue({
      name: wishlist.Wishlist_Name,
      description: wishlist.Description
    });
    setIsModalVisible(true);
  };

  // Handle modal submit
  const handleModalSubmit = (values) => {
    if (editingWishlist) {
      handleUpdateWishlist(values);
    } else {
      handleCreateWishlist(values);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold' }}>
            <HeartFilled style={{ color: 'rgb(255, 57, 69)', marginRight: '10px' }} />
            Danh sách Wishlist của tôi
          </h1>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={showCreateModal}
            size="large"
            style={{ backgroundColor: 'rgb(255, 57, 69)', borderColor: 'rgb(255, 57, 69)' }}
          >
            Tạo Wishlist mới
          </Button>
        </div>

        {/* Wishlists Grid */}
        {wishlists.length === 0 ? (
          <Card>
            <Empty 
              description="Bạn chưa có wishlist nào"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            >
              <Button type="primary" onClick={showCreateModal}>
                Tạo Wishlist đầu tiên
              </Button>
            </Empty>
          </Card>
        ) : (
          <Row gutter={[16, 16]}>
            {wishlists.map((wishlist) => (
              <Col xs={24} sm={24} md={12} lg={12} xl={8} key={wishlist.Wishlist_ID}>
                <Card
                  title={
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '18px', fontWeight: 'bold' }}>
                        {wishlist.Wishlist_Name}
                      </span>
                      <Tag color="blue">{wishlist.Books.length} sách</Tag>
                    </div>
                  }
                  extra={
                    <div>
                      <Button 
                        type="text" 
                        icon={<EditOutlined />}
                        onClick={() => showEditModal(wishlist)}
                        style={{ marginRight: '8px' }}
                      />
                      <Popconfirm
                        title="Xóa wishlist này?"
                        description="Tất cả sách trong wishlist sẽ bị xóa. Bạn có chắc chắn?"
                        onConfirm={() => handleDeleteWishlist(wishlist.Wishlist_ID)}
                        okText="Xóa"
                        cancelText="Hủy"
                        okButtonProps={{ danger: true }}
                      >
                        <Button 
                          type="text" 
                          danger
                          icon={<DeleteOutlined />}
                        />
                      </Popconfirm>
                    </div>
                  }
                  style={{ height: '100%' }}
                  bodyStyle={{ maxHeight: '400px', overflowY: 'auto' }}
                >
                  {/* Description */}
                  {wishlist.Description && (
                    <p style={{ color: '#666', marginBottom: '16px', fontStyle: 'italic' }}>
                      {wishlist.Description}
                    </p>
                  )}

                  {/* Books List */}
                  {wishlist.Books.length === 0 ? (
                    <Empty 
                      description="Chưa có sách nào"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      style={{ padding: '20px 0' }}
                    />
                  ) : (
                    <div>
                      {wishlist.Books.map((book) => (
                        <div 
                          key={book.Book_ID}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px',
                            marginBottom: '8px',
                            background: '#f9f9f9',
                            borderRadius: '8px',
                            border: '1px solid #e6e6e6',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#fff';
                            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#f9f9f9';
                            e.currentTarget.style.boxShadow = 'none';
                          }}
                        >
                          <div style={{ flex: 1, marginRight: '12px' }}>
                            <div 
                              style={{ 
                                fontWeight: '500', 
                                marginBottom: '4px',
                                cursor: 'pointer',
                                color: '#1890ff'
                              }}
                              onClick={() => navigate(`/product-details/${book.Book_ID}`)}
                            >
                              <BookOutlined style={{ marginRight: '6px' }} />
                              {book.Title}
                            </div>
                            <div style={{ fontSize: '14px', color: '#666' }}>
                              {book.Publisher_Name}
                            </div>
                            <div style={{ fontSize: '16px', color: 'rgb(255, 57, 69)', fontWeight: 'bold', marginTop: '4px' }}>
                              {book.Price?.toLocaleString()} VNĐ
                            </div>
                          </div>
                          <Popconfirm
                            title="Xóa sách này?"
                            onConfirm={() => handleRemoveBook(wishlist.Wishlist_ID, book.Book_ID)}
                            okText="Xóa"
                            cancelText="Hủy"
                          >
                            <Button 
                              type="text" 
                              danger 
                              size="small"
                              icon={<DeleteOutlined />}
                            />
                          </Popconfirm>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </Col>
            ))}
          </Row>
        )}

        {/* Create/Edit Modal */}
        <Modal
          title={editingWishlist ? 'Chỉnh sửa Wishlist' : 'Tạo Wishlist mới'}
          open={isModalVisible}
          onCancel={() => {
            setIsModalVisible(false);
            setEditingWishlist(null);
            form.resetFields();
          }}
          footer={null}
          destroyOnClose
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleModalSubmit}
          >
            <Form.Item
              name="name"
              label="Tên Wishlist"
              rules={[
                { required: true, message: 'Vui lòng nhập tên wishlist!' },
                { max: 100, message: 'Tên wishlist không được quá 100 ký tự!' }
              ]}
            >
              <Input placeholder="Ví dụ: Sách muốn đọc mùa hè" />
            </Form.Item>

            <Form.Item
              name="description"
              label="Mô tả (tuỳ chọn)"
              rules={[
                { max: 500, message: 'Mô tả không được quá 500 ký tự!' }
              ]}
            >
              <Input.TextArea 
                rows={3} 
                placeholder="Thêm mô tả cho wishlist của bạn..."
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
              <Button 
                onClick={() => {
                  setIsModalVisible(false);
                  setEditingWishlist(null);
                  form.resetFields();
                }}
                style={{ marginRight: '8px' }}
              >
                Hủy
              </Button>
              <Button 
                type="primary" 
                htmlType="submit"
                style={{ backgroundColor: 'rgb(255, 57, 69)', borderColor: 'rgb(255, 57, 69)' }}
              >
                {editingWishlist ? 'Cập nhật' : 'Tạo mới'}
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </div>
  );
};

export default WishlistPage;