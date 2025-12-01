import { Row, Col, Image, Rate, message, Modal, Button, List } from 'antd'
import React, { useState, useCallback, useEffect } from 'react'
import { 
  WrapperStyleNameProduct, 
  WrapperStyleTextSell, 
  WrapperPriceProduct, 
  WrapperPriceTextProduct, 
  WrapperAddressProduct, 
  WrapperQualityProduct, 
  WrapperInputNumber 
} from './style'
import { MinusOutlined, PlusOutlined, HeartOutlined, HeartFilled } from '@ant-design/icons';
import ButtonComponent from '../ButtonComponent/ButtonComponent'
import ReviewSection from '../ReviewSection/ReviewSection'
import axios from 'axios'
import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { useNavigate, useLocation } from 'react-router-dom'

const ProductDetailComponent = ({ idProduct }) => {
  const [numProduct, setNumProduct] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoadingWishlist, setIsLoadingWishlist] = useState(true);
  const [wishlistId, setWishlistId] = useState(null);
  const [isWishlistModalVisible, setIsWishlistModalVisible] = useState(false);
  const [availableWishlists, setAvailableWishlists] = useState([]);
  
  const user = useSelector((state) => state.user);
  const navigate = useNavigate();
  const location = useLocation();

  const fetchGetDetailsProduct = async () => {
      if (idProduct) {
          const res = await axios.get(`${process.env.REACT_APP_API_URL}/books/${idProduct}`);
          return res.data;
      }
  }

  const { isLoading, data: productDetails } = useQuery({
      queryKey: ['product-details', idProduct],
      queryFn: fetchGetDetailsProduct,
      enabled: !!idProduct
  });

  // ============================================
  // GHI LẠI LỊCH SỬ DUYỆT WEB
  // ============================================
  useEffect(() => {
    // Chỉ ghi lại nếu: Có ID sách + Đã đăng nhập
    if (idProduct && user?.access_token) {
      const logBrowsing = async () => {
        try {
          await axios.post(
            `${process.env.REACT_APP_API_URL}/history/browsing`,
            { bookId: idProduct },
            { headers: { Authorization: `Bearer ${user.access_token}` } }
          );
          // console.log("Đã ghi lại lịch sử xem sách:", idProduct);
        } catch (error) {
          console.error("Lỗi ghi lịch sử duyệt:", error);
        }
      };
      
      logBrowsing();
    }
  }, [idProduct, user?.access_token]); // Chạy lại khi ID sách hoặc user thay đổi

  // Kiểm tra sách có trong wishlist không khi component mount
  useEffect(() => {
    const checkWishlistStatus = async () => {
      if (!user?.access_token || !idProduct) {
        setIsLoadingWishlist(false);
        setIsFavorite(false);
        setWishlistId(null);
        return;
      }

      try {
        const res = await axios.get(
          `${process.env.REACT_APP_API_URL}/wishlist`,
          { headers: { Authorization: `Bearer ${user.access_token}` }}
        );

        let found = false;
        let foundWishlistId = null;

        if (Array.isArray(res.data) && res.data.length > 0) {
          res.data.forEach(wishlist => {
            if (wishlist.Books && Array.isArray(wishlist.Books)) {
              const bookInWishlist = wishlist.Books.find(book => {
                return book.Book_ID == idProduct || book.Book_ID === parseInt(idProduct);
              });
              
              if (bookInWishlist) {
                found = true;
                foundWishlistId = wishlist.Wishlist_ID;
              }
            }
          });
        }

        setIsFavorite(found);
        setWishlistId(foundWishlistId);
      } catch (error) {
        console.error('Error checking wishlist:', error);
        setIsFavorite(false);
        setWishlistId(null);
      } finally {
        setIsLoadingWishlist(false);
      }
    };

    checkWishlistStatus();
  }, [user?.access_token, idProduct]);

  const onChange = useCallback((value) => { 
      setNumProduct(Number(value))
  }, []);

  const handleChangeCount = useCallback((type) => {
      if(type === 'increase') {
          if(numProduct < productDetails?.Stock_quantity) {
             setNumProduct(numProduct + 1)
          } else {
              message.warning('Đã đạt số lượng tối đa trong kho!')
          }
      } else {
          if(numProduct > 1) {
              setNumProduct(numProduct - 1)
          }
      }
  }, [numProduct, productDetails?.Stock_quantity]);

  const handleCheckout = useCallback(() => {
      navigate('/orders');
  }, [navigate]);
      
  const handleAddOrderProduct = useCallback(async () => {
      if (!user?.access_token) { 
          message.warning('Vui lòng đăng nhập để mua hàng!')
          navigate('/sign-in', { state: location?.pathname })
          return
      }

      if (numProduct > productDetails?.Stock_quantity) {
          message.error('Số lượng vượt quá tồn kho!')
          return
      }

      try {
          const res = await axios.post(
              `${process.env.REACT_APP_API_URL}/cart`,
              { bookId: idProduct, quantity: numProduct },
              { headers: { Authorization: `Bearer ${user.access_token}` }}
          );

          if (res.status === 200 || res.status === 201) {
              setShowSuccess(true);
              setTimeout(() => setShowSuccess(false), 1500);
              setNumProduct(1);
          }
      } catch (error) {
          const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Lỗi khi thêm vào giỏ hàng'
          message.error(errorMsg)
      }
  }, [idProduct, numProduct, user?.access_token, productDetails?.Stock_quantity, navigate, location?.pathname]);

  const handleToggleFavorite = useCallback(async () => {
    if (!user?.access_token) {
      message.warning('Vui lòng đăng nhập để thêm yêu thích!')
      navigate('/sign-in', { state: location?.pathname })
      return
    }
    
    try {
      if (isFavorite) {
        if (!wishlistId) {
          message.error('Đang tải lại thông tin wishlist...');
          
          const res = await axios.get(
            `${process.env.REACT_APP_API_URL}/wishlist`,
            { headers: { Authorization: `Bearer ${user.access_token}` }}
          );

          let foundWishlistId = null;
          if (Array.isArray(res.data)) {
            res.data.forEach(wishlist => {
              if (wishlist.Books && Array.isArray(wishlist.Books)) {
                const bookInWishlist = wishlist.Books.find(book => 
                  book.Book_ID === parseInt(idProduct)
                );
                if (bookInWishlist) {
                  foundWishlistId = wishlist.Wishlist_ID;
                }
              }
            });
          }

          if (!foundWishlistId) {
            message.error('Không tìm thấy sách trong wishlist');
            setIsFavorite(false);
            return;
          }

          setWishlistId(foundWishlistId);

          await axios.delete(
            `${process.env.REACT_APP_API_URL}/wishlist/${foundWishlistId}/book/${idProduct}`,
            { headers: { Authorization: `Bearer ${user.access_token}` }}
          );
        } else {
          await axios.delete(
            `${process.env.REACT_APP_API_URL}/wishlist/${wishlistId}/book/${idProduct}`,
            { headers: { Authorization: `Bearer ${user.access_token}` }}
          );
        }

        setIsFavorite(false);
        setWishlistId(null);
        message.success('Đã bỏ yêu thích!');
      } else {
        const res = await axios.get(
          `${process.env.REACT_APP_API_URL}/wishlist`,
          { headers: { Authorization: `Bearer ${user.access_token}` }}
        );

        if (res.data && res.data.length > 0) {
          setAvailableWishlists(res.data);
          setIsWishlistModalVisible(true);
        } else {
          await handleAddToWishlist(null);
        }
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error);
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Lỗi khi xử lý yêu thích'
      message.error(errorMsg);
    }
  }, [isFavorite, wishlistId, idProduct, user?.access_token, navigate, location?.pathname]);

  const handleAddToWishlist = async (selectedWishlistId) => {
    try {
      const res = await axios.post(
        `${process.env.REACT_APP_API_URL}/wishlist`,
        { 
          bookId: idProduct,
          wishlistId: selectedWishlistId
        },
        { headers: { Authorization: `Bearer ${user.access_token}` }}
      );

      setIsFavorite(true);
      setWishlistId(res.data.wishlistId);
      setIsWishlistModalVisible(false);
      
      const wishlistName = selectedWishlistId 
        ? availableWishlists.find(w => w.Wishlist_ID === selectedWishlistId)?.Wishlist_Name
        : 'My Wishlist';
      
      message.success(`Đã thêm vào "${wishlistName}"!`);
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Lỗi khi thêm vào wishlist'
      message.error(errorMsg);
    }
  };

  if (isLoading || isLoadingWishlist) return <div style={{padding: '20px'}}>Đang tải dữ liệu...</div>;
  if (!productDetails) return <div>Không tìm thấy sản phẩm</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* POPUP CUSTOM */}
      {showSuccess && (
        <div style={styles.overlay}>
          <div style={styles.popup}>
            <span style={styles.icon}>✔</span>
            <span style={styles.text}>Thêm vào giỏ hàng thành công!</span>
          </div>
        </div>
      )}

      {/* MODAL CHỌN WISHLIST */}
      <Modal
        title="Chọn Wishlist"
        open={isWishlistModalVisible}
        onCancel={() => setIsWishlistModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsWishlistModalVisible(false)}>
            Hủy
          </Button>,
          <Button 
            key="create" 
            type="primary"
            onClick={() => {
              setIsWishlistModalVisible(false);
              navigate('/wishlist');
            }}
            style={{ backgroundColor: 'rgb(255, 57, 69)', borderColor: 'rgb(255, 57, 69)' }}
          >
            Tạo Wishlist mới
          </Button>
        ]}
      >
        <p style={{ marginBottom: '16px', color: '#666' }}>
          Thêm "{productDetails?.Title}" vào wishlist nào?
        </p>
        <List
          dataSource={availableWishlists}
          renderItem={(wishlist) => (
            <List.Item
              style={{
                cursor: 'pointer',
                padding: '12px',
                borderRadius: '8px',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f5f5f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
              onClick={() => handleAddToWishlist(wishlist.Wishlist_ID)}
            >
              <List.Item.Meta
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: '500' }}>{wishlist.Wishlist_Name}</span>
                    <span style={{ fontSize: '12px', color: '#999' }}>
                      {wishlist.Books.length} sách
                    </span>
                  </div>
                }
                description={wishlist.Description}
              />
            </List.Item>
          )}
        />
      </Modal>

      {/* PRODUCT DETAILS */}
      <Row style={{padding: '16px', background: '#fff', borderRadius: '4px', marginBottom: '20px'}}>
          <Col span={10} style={{borderRight: '1px solid #e6e6e6', paddingRight: '8px'}}> 
            <Image 
              src={productDetails.Cover_URL || "https://via.placeholder.com/400"} 
              alt="Image Product" 
              preview={false} 
              style={{ width: '100%', height: '400px', objectFit: 'cover' }} 
            /> 
          </Col>

          <Col span={14} style={{paddingLeft: '10px'}}> 
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
              <WrapperStyleNameProduct>{productDetails.Title}</WrapperStyleNameProduct>
              
              <button 
                onClick={handleToggleFavorite}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: '5px',
                  fontSize: '24px',
                  color: isFavorite ? 'rgb(255, 57, 69)' : '#999',
                  transition: 'all 0.3s ease'
                }}
              >
                {isFavorite ? <HeartFilled /> : <HeartOutlined />}
              </button>
            </div>

            <div>
              <Rate disabled defaultValue={5} style={{ fontSize: '12px', color: 'rgb(253, 216, 54)' }} />
              <WrapperStyleTextSell> | Tác giả: {productDetails.Authors_List} | Tồn kho: {productDetails.Stock_quantity}</WrapperStyleTextSell>
            </div>

            <WrapperPriceProduct>
              <WrapperPriceTextProduct>{productDetails.Price?.toLocaleString()} VNĐ</WrapperPriceTextProduct>
            </WrapperPriceProduct>

            <WrapperAddressProduct>
              <span>Giao đến: </span>
              <span className='address'> {user.address} {user.city} {user.country} </span>
            </WrapperAddressProduct>
            
            <div style={{ margin: '10px 0 20px', padding: '10px 0', borderTop: '1px solid #e6e6e6', borderBottom: '1px solid #e6e6e6'}}> 
              <div style={{marginBottom: '10px'}}>Số lượng</div>

              <WrapperQualityProduct>
                <button style={{border: 'none', background: 'transparent', cursor: 'pointer'}} onClick={() => handleChangeCount('decrease')}>
                  <MinusOutlined style={{color: '#000', fontSize: '20px'}} />
                </button>

                <WrapperInputNumber 
                  defaultValue={1} 
                  onChange={onChange} 
                  value={numProduct} 
                  size='small' 
                  min={1} 
                  max={productDetails.Stock_quantity} 
                />

                <button style={{border: 'none', background: 'transparent', cursor: 'pointer'}} onClick={() => handleChangeCount('increase')}>
                  <PlusOutlined style={{color: '#000', fontSize: '20px'}} />
                </button>
              </WrapperQualityProduct>
            </div>

            <div style={{display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ButtonComponent
                onClick={handleAddOrderProduct}
                bordered='false'
                size={40}
                styleButton={{
                  backgroundColor: 'rgb(255, 57, 69)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: "4px",
                  height: '48px',
                  width: '220px'
                }}
                textButton={'Thêm vào giỏ hàng'}
                styleTextButton={{color: '#fff', fontSize: '15px', fontWeight: '700'}}
              />

              <ButtonComponent
                size={40}
                styleButton={{
                  backgroundColor: '#fff',
                  color: 'rgb(13, 92, 182)',
                  border: '1px solid rgb(13, 92, 182)',
                  borderRadius: "4px",
                  height: '48px',
                  width: '220px'
                }}
                onClick={() => {
                  handleAddOrderProduct();
                  handleCheckout();
                }}
                textButton={'Chọn mua'}
                styleTextButton={{color: 'rgb(13, 92, 182)', fontSize: '15px', fontWeight: '700'}}
              />
            </div>
          </Col>
      </Row>

      {/* REVIEW SECTION */}
      <ReviewSection bookId={idProduct} />
    </div>
  )
}

export default ProductDetailComponent


/* ===== POPUP STYLES ===== */
const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.25)",
    zIndex: 9999,
  },
  popup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    backgroundColor: "#fff",
    padding: "15px 25px",
    borderRadius: "8px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
    fontSize: "16px",
    animation: "fadeIn 0.2s ease-in-out",
  },
  icon: {
    color: "green",
    fontSize: "22px",
    fontWeight: 700,
  },
  text: {
    fontSize: "16px",
    fontWeight: 500,
    color: "#333",
  },
};