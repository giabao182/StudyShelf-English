// File: src/pages/ReviewPage/ReviewPage.jsx
// Trang Review độc lập (nếu muốn có route riêng cho reviews)

import React, { useState, useEffect } from 'react';
import { Card, Rate, Button, Input, message, Modal, Empty, Avatar, Spin, Breadcrumb } from 'antd';
import { DeleteOutlined, UserOutlined, HomeOutlined, BookOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';

const { TextArea } = Input;

const ReviewPage = () => {
  const { bookId } = useParams(); // Lấy bookId từ URL: /reviews/:bookId
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookInfo, setBookInfo] = useState(null);
  const [loadingBook, setLoadingBook] = useState(true);
  
  const user = useSelector((state) => state.user);
  const navigate = useNavigate();

  // Fetch book details
  const fetchBookDetails = async () => {
    if (!bookId) {
      setLoadingBook(false);
      return;
    }

    try {
      setLoadingBook(true);
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/books/${bookId}`);
      setBookInfo(res.data);
    } catch (error) {
      console.error('Error fetching book details:', error);
      message.error('Không thể tải thông tin sách');
    } finally {
      setLoadingBook(false);
    }
  };

  // Fetch reviews
  const fetchReviews = async () => {
    if (!bookId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/reviews/${bookId}`);
      setReviews(res.data || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      // Không hiển thị lỗi nếu chưa có review nào (404 là bình thường)
      if (error.response?.status !== 404) {
        message.error('Lỗi khi tải đánh giá');
      }
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (bookId) {
      fetchBookDetails();
      fetchReviews();
    } else {
      setLoading(false);
      setLoadingBook(false);
    }
  }, [bookId]);

  // Create review
  const handleCreateReview = async () => {
    if (!user?.access_token) {
      message.warning('Vui lòng đăng nhập để đánh giá!');
      navigate('/sign-in', { state: `/reviews/${bookId}` });
      return;
    }

    if (rating === 0) {
      message.warning('Vui lòng chọn số sao đánh giá!');
      return;
    }

    try {
      setSubmitting(true);
      await axios.post(
        `${process.env.REACT_APP_API_URL}/reviews`,
        { bookId, rating, content },
        { headers: { Authorization: `Bearer ${user.access_token}` }}
      );
      
      message.success('Đánh giá đã được tạo thành công!');
      setIsModalVisible(false);
      setRating(0);
      setContent('');
      fetchReviews();
    } catch (error) {
      console.error('Error creating review:', error);
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Lỗi khi tạo đánh giá';
      message.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete review
  const handleDeleteReview = (reviewId) => {
    if (!user?.access_token) {
      message.warning('Vui lòng đăng nhập!');
      return;
    }

    Modal.confirm({
      title: 'Xác nhận xóa',
      content: 'Bạn có chắc chắn muốn xóa đánh giá này?',
      okText: 'Xóa',
      cancelText: 'Hủy',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await axios.delete(
            `${process.env.REACT_APP_API_URL}/reviews/${reviewId}`,
            { headers: { Authorization: `Bearer ${user.access_token}` }}
          );
          
          message.success('Xóa đánh giá thành công!');
          fetchReviews();
        } catch (error) {
          console.error('Error deleting review:', error);
          const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Lỗi khi xóa đánh giá';
          message.error(errorMsg);
        }
      }
    });
  };

  // Calculate average rating
  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.Rating, 0) / reviews.length).toFixed(1)
    : 0;

  // Loading state
  if (loadingBook) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <Spin size="large" tip="Đang tải thông tin sách..." />
      </div>
    );
  }

  // No book found
  if (!bookInfo && !loadingBook) {
    return (
      <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
        <Card>
          <Empty 
            description="Không tìm thấy sách"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button type="primary" onClick={() => navigate('/')}>
              Quay về trang chủ
            </Button>
          </Empty>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Breadcrumb */}
      <Breadcrumb style={{ marginBottom: '24px' }}>
        <Breadcrumb.Item>
          <Link to="/">
            <HomeOutlined /> Trang chủ
          </Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>
          <Link to={`/product-details/${bookId}`}>
            <BookOutlined /> {bookInfo?.Title}
          </Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>Đánh giá</Breadcrumb.Item>
      </Breadcrumb>

      {/* Book Info Header */}
      <Card 
        style={{ marginBottom: '24px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
        bodyStyle={{ padding: '24px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <img 
            src={bookInfo?.Cover_URL || 'https://via.placeholder.com/100'} 
            alt={bookInfo?.Title}
            style={{ 
              width: '100px', 
              height: '140px', 
              objectFit: 'cover', 
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              cursor: 'pointer'
            }}
            onClick={() => navigate(`/product-details/${bookId}`)}
          />
          <div style={{ flex: 1 }}>
            <h1 style={{ color: 'white', marginBottom: '8px', fontSize: '24px', cursor: 'pointer' }}
                onClick={() => navigate(`/product-details/${bookId}`)}>
              {bookInfo?.Title}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: '16px' }}>
              Tác giả: {bookInfo?.Authors_List}
            </p>
            <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Rate disabled value={parseFloat(averageRating)} style={{ fontSize: '18px' }} />
                <span style={{ color: 'white', fontSize: '18px', fontWeight: 'bold' }}>
                  {averageRating}
                </span>
                <span style={{ color: 'rgba(255,255,255,0.8)' }}>
                  ({reviews.length} đánh giá)
                </span>
              </div>
            </div>
          </div>
          <Button 
            type="primary" 
            size="large"
            onClick={() => setIsModalVisible(true)}
            style={{ 
              background: 'white', 
              color: '#667eea',
              border: 'none',
              height: '48px',
              padding: '0 32px',
              fontWeight: 'bold'
            }}
          >
            Viết đánh giá
          </Button>
        </div>
      </Card>

      {/* Reviews List */}
      <Card title={<span style={{ fontSize: '20px', fontWeight: 'bold' }}>Đánh giá từ độc giả</span>}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Spin size="large" tip="Đang tải đánh giá..." />
          </div>
        ) : reviews.length === 0 ? (
          <Empty 
            description="Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá cuốn sách này!"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button type="primary" onClick={() => setIsModalVisible(true)}>
              Viết đánh giá đầu tiên
            </Button>
          </Empty>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {reviews.map((review) => (
              <Card
                key={review.Review_ID}
                style={{ 
                  background: '#fafafa',
                  border: '1px solid #e8e8e8'
                }}
                bodyStyle={{ padding: '20px' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    {/* User Info */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                      <Avatar 
                        icon={<UserOutlined />} 
                        size={40}
                        style={{ background: '#667eea' }}
                      />
                      <div>
                        <div style={{ fontWeight: 'bold', fontSize: '16px' }}>
                          {review.First_name} {review.Last_name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#999' }}>
                          {new Date(review.Date_created).toLocaleDateString('vi-VN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Rating */}
                    <Rate disabled value={review.Rating} style={{ fontSize: '16px', marginBottom: '12px' }} />

                    {/* Review Content */}
                    {review.Review_content && (
                      <p style={{ 
                        margin: 0, 
                        color: '#333',
                        lineHeight: '1.6',
                        fontSize: '14px'
                      }}>
                        {review.Review_content}
                      </p>
                    )}
                  </div>

                  {/* Delete Button - only show for review owner */}
                  {user?.id === review.Buyer_ID && (
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => handleDeleteReview(review.Review_ID)}
                      style={{ marginLeft: '16px' }}
                    >
                      Xóa
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      {/* Create Review Modal */}
      <Modal
        title="Viết đánh giá của bạn"
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          setRating(0);
          setContent('');
        }}
        footer={[
          <Button 
            key="cancel" 
            onClick={() => {
              setIsModalVisible(false);
              setRating(0);
              setContent('');
            }}
          >
            Hủy
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={submitting}
            onClick={handleCreateReview}
            style={{ background: '#667eea', borderColor: '#667eea' }}
          >
            Gửi đánh giá
          </Button>
        ]}
      >
        <div style={{ padding: '16px 0' }}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
              Đánh giá của bạn <span style={{ color: 'red' }}>*</span>
            </label>
            <Rate 
              value={rating} 
              onChange={setRating}
              style={{ fontSize: '32px' }}
            />
            {rating > 0 && (
              <div style={{ marginTop: '8px', color: '#666', fontSize: '14px' }}>
                {rating === 5 && '⭐ Xuất sắc!'}
                {rating === 4 && '👍 Rất tốt!'}
                {rating === 3 && '😊 Tốt'}
                {rating === 2 && '😐 Bình thường'}
                {rating === 1 && '😞 Không hài lòng'}
              </div>
            )}
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
              Nội dung đánh giá (không bắt buộc)
            </label>
            <TextArea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Chia sẻ cảm nhận của bạn về cuốn sách này..."
              rows={4}
              maxLength={500}
              showCount
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ReviewPage;