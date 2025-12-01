import React, { useState, useEffect, useCallback } from 'react';
import { Card, Rate, Button, Input, message, Modal, Empty, Avatar, Divider } from 'antd';
import { DeleteOutlined, UserOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';

const { TextArea } = Input;

const ReviewSection = ({ bookId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const user = useSelector((state) => state.user);
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch reviews
  const fetchReviews = useCallback(async () => {
    if (!bookId) return;
    
    try {
      setLoading(true);
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/reviews/${bookId}`);
      setReviews(res.data || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // Create review
  const handleCreateReview = async () => {
    if (!user?.access_token) {
      message.warning('Vui lòng đăng nhập để đánh giá!');
      navigate('/sign-in', { state: location?.pathname });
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

  // Delete review - FIXED: Simplified version without Modal.confirm
  const handleDeleteReview = async (reviewId) => {
    if (!user?.access_token) {
      message.warning('Vui lòng đăng nhập!');
      return;
    }

    console.log('=== DELETE REVIEW FRONTEND ===');
    console.log('Review ID:', reviewId);
    console.log('API URL:', process.env.REACT_APP_API_URL);
    console.log('Full URL:', `${process.env.REACT_APP_API_URL}/reviews/${reviewId}`);
    console.log('Token:', user.access_token ? 'EXISTS' : 'MISSING');

    // Confirm trước khi xóa
    if (!window.confirm('Bạn có chắc chắn muốn xóa đánh giá này?')) {
      console.log('User cancelled delete');
      return;
    }

    try {
      console.log('Sending DELETE request...');
      
      const url = `${process.env.REACT_APP_API_URL}/reviews/${reviewId}`;
      const headers = { Authorization: `Bearer ${user.access_token}` };
      
      console.log('URL:', url);
      console.log('Headers:', headers);
      
      const response = await axios.delete(url, { headers });
      
      console.log('Delete response:', response);
      console.log('Response data:', response.data);
      
      message.success('Xóa đánh giá thành công!');
      fetchReviews();
    } catch (error) {
      console.error('=== DELETE ERROR ===');
      console.error('Full error object:', error);
      console.error('Error message:', error.message);
      console.error('Error response:', error.response);
      console.error('Response status:', error.response?.status);
      console.error('Response data:', error.response?.data);
      
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Lỗi khi xóa đánh giá';
      message.error(errorMsg);
    }
  };

  // Calculate average rating
  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.Rating, 0) / reviews.length).toFixed(1)
    : 0;

  if (loading) return <div style={{padding: '20px', textAlign: 'center'}}>Đang tải đánh giá...</div>;

  return (
    <div style={{ marginTop: '30px' }}>
      {/* Summary Section */}
      <Card 
        style={{ marginBottom: '20px', background: '#f9f9f9' }}
        bodyStyle={{ padding: '24px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#faad14', lineHeight: 1 }}>
                {averageRating}
              </div>
              <Rate disabled value={parseFloat(averageRating)} style={{ fontSize: '20px' }} />
              <div style={{ fontSize: '14px', color: '#666', marginTop: '8px' }}>
                {reviews.length} đánh giá
              </div>
            </div>
            
            <Divider type="vertical" style={{ height: '80px' }} />
            
            <div style={{ flex: 1 }}>
              {[5, 4, 3, 2, 1].map(star => {
                const count = reviews.filter(r => r.Rating === star).length;
                const percentage = reviews.length > 0 ? (count / reviews.length * 100).toFixed(0) : 0;
                
                return (
                  <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <span style={{ width: '60px', fontSize: '14px' }}>{star} sao</span>
                    <div style={{ 
                      flex: 1, 
                      height: '8px', 
                      background: '#e8e8e8', 
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{ 
                        width: `${percentage}%`, 
                        height: '100%', 
                        background: '#faad14',
                        transition: 'width 0.3s ease'
                      }} />
                    </div>
                    <span style={{ width: '50px', fontSize: '14px', color: '#666' }}>
                      {count} ({percentage}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          
          <Button 
            type="primary"
            size="large"
            onClick={() => setIsModalVisible(true)}
            style={{ 
              background: 'rgb(255, 57, 69)', 
              borderColor: 'rgb(255, 57, 69)',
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
      <Card 
        title={
          <span style={{ fontSize: '18px', fontWeight: 'bold' }}>
            Đánh giá từ độc giả ({reviews.length})
          </span>
        }
      >
        {reviews.length === 0 ? (
          <Empty 
            description="Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá cuốn sách này!"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {reviews.map((review) => {
              const userId = String(user?.id || '').trim();
              const buyerId = String(review.Buyer_ID || '').trim();
              const isOwner = userId && buyerId && userId === buyerId;
              
              console.log('=== RENDER REVIEW ===');
              console.log('Review ID:', review.Review_ID);
              console.log('User ID:', `"${userId}"`);
              console.log('Buyer ID:', `"${buyerId}"`);
              console.log('isOwner:', isOwner);
              console.log('Button will render:', isOwner ? 'YES' : 'NO');
              
              return (
                <div 
                  key={review.Review_ID}
                  style={{ 
                    padding: '20px',
                    background: '#fafafa',
                    borderRadius: '8px',
                    border: '1px solid #e8e8e8'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      {/* User Info */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <Avatar 
                          icon={<UserOutlined />} 
                          size={40}
                          style={{ background: 'rgb(255, 57, 69)' }}
                        />
                        <div>
                          <div style={{ fontWeight: 'bold', fontSize: '15px' }}>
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

                    {/* Delete Button - FIXED: trim whitespace */}
                    {isOwner && (
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => {
                          console.log('DELETE BUTTON CLICKED!', review.Review_ID);
                          handleDeleteReview(review.Review_ID);
                        }}
                        style={{ marginLeft: '16px' }}
                      >
                        Xóa
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Create Review Modal */}
      <Modal
        title={<span style={{ fontSize: '18px', fontWeight: 'bold' }}>Viết đánh giá của bạn</span>}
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
            style={{ background: 'rgb(255, 57, 69)', borderColor: 'rgb(255, 57, 69)' }}
          >
            Gửi đánh giá
          </Button>
        ]}
        width={600}
      >
        <div style={{ padding: '16px 0' }}>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '12px', fontWeight: '500', fontSize: '15px' }}>
              Đánh giá của bạn <span style={{ color: 'red' }}>*</span>
            </label>
            <Rate 
              value={rating} 
              onChange={setRating}
              style={{ fontSize: '36px' }}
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
            <label style={{ display: 'block', marginBottom: '12px', fontWeight: '500', fontSize: '15px' }}>
              Nội dung đánh giá (không bắt buộc)
            </label>
            <TextArea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Chia sẻ cảm nhận của bạn về cuốn sách này... Những gì bạn thích hoặc không thích? Bạn có giới thiệu cho người khác không?"
              rows={5}
              maxLength={500}
              showCount
              style={{ fontSize: '14px' }}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ReviewSection;