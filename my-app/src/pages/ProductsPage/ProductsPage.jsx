import React, { useState, useEffect } from 'react';
import { Row, Col } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import TypeProduct from '../../hooks/components/TypeProduct/TypeProduct';
import NavbarComponent from '../../hooks/components/NavbarComponent/NavbarComponent';
import CartComponent from '../../hooks/components/CartComponent/CartComponent';
import * as ProductService from '../../Services/ProductService';
import { 
    WrapperTypeProducts, 
    WrapperTitleText, 
    WrapperButtonMore, 
    WrapperProduct,
    WrapperNavbar 
} from './style';

const Products = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const user = useSelector((state) => state.user); // Lấy user từ Redux để ghi lịch sử
    
    // Danh mục sản phẩm
    const arr = [
        'Fantasy', 
        'Cyberpunk', 
        'Mystery', 
        'Romance', 
        'Children', 
        'History', 
        'Business',
        'Technology',
        'Manga',
        'Urban Fantasy',
        'Detective Noir',
        'Software Engineering',
        'Shonen'
    ];
    
    const [visibleCount, setVisibleCount] = useState(20);
    const [searchResults, setSearchResults] = useState(null);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    // ==================== FETCH ALL PRODUCTS ====================
    const fetchProductAll = async () => {
        const res = await ProductService.getAllProducts();
        return res;
    };

    const { isLoading, data: products } = useQuery({
        queryKey: ['products'],
        queryFn: fetchProductAll,
        retry: 3,
        retryDelay: 1000,
        staleTime: 5000,
        enabled: !searchKeyword // Chỉ fetch khi KHÔNG có search
    });
    
    // ==================== SEARCH / FILTER BY CATEGORY ====================
    const fetchSearchResults = async (keyword) => {
        if (!keyword) {
            setSearchResults(null);
            return;
        }

        setIsSearching(true);
        try {
            // 1. Gọi API tìm kiếm sản phẩm
            const url = `${process.env.REACT_APP_API_URL}/books?search=${keyword}`;
            const res = await axios.get(url);
            setSearchResults(res.data);

            // 2. [MỚI] Ghi lại lịch sử tìm kiếm KÈM SỐ LƯỢNG KẾT QUẢ
            if (user?.access_token) {
                axios.post(
                    `${process.env.REACT_APP_API_URL}/history/search`,
                    { 
                        searchQuery: keyword,
                        resultCount: res.data.length  // ⬅️ GỬI SỐ LƯỢNG KẾT QUẢ
                    },
                    { headers: { Authorization: `Bearer ${user.access_token}` } }
                ).catch(err => console.error("Lỗi ghi lịch sử search:", err));
            }
        } catch (error) {
            console.error('❌ Lỗi tìm kiếm:', error);
            setSearchResults([]);
        } finally {
            setIsSearching(false);
        }
    };

    // ==================== THEO DÕI URL SEARCH PARAMS ====================
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const search = params.get('search');
        
        if (search) {
            setSearchKeyword(search);
            fetchSearchResults(search);
            setVisibleCount(20); // Reset về 20 sản phẩm đầu
        } else {
            setSearchKeyword('');
            setSearchResults(null);
        }
    }, [location.search]);

    // ==================== XỬ LÝ CLICK DANH MỤC ====================
    const handleNavigateType = (type) => {
        // Chuyển hướng URL với search param, useEffect sẽ tự động bắt và gọi API
        navigate(`/products?search=${type.trim()}`);
    };

    // ==================== CHỌN DỮ LIỆU HIỂN THỊ ====================
    const dataToDisplay = searchKeyword ? searchResults : products;
    const displayedProducts = dataToDisplay?.slice(0, visibleCount);
    const isLoadingData = searchKeyword ? isSearching : isLoading;

    const handleLoadMore = () => {
        setVisibleCount(prev => prev + 20);
    };

    return (
        <div>
            {/* ==================== HEADER - DANH MỤC SẢN PHẨM ==================== */}
            <div style={{ width: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'center' }}>
                <WrapperTypeProducts>
                    {arr.map((item) => (
                        <div 
                            key={item} 
                            onClick={() => handleNavigateType(item)} 
                            style={{ cursor: 'pointer' }}
                        >
                            <TypeProduct name={item} />
                        </div>
                    ))}
                </WrapperTypeProducts>
            </div>

            {/* ==================== BODY - NỘI DUNG CHÍNH ==================== */}
            <div className='body' style={{ width: '100%', backgroundColor: '#efefef' }}>
                <div id="container" style={{ width: '1280px', margin: '0 auto', height: '100%', paddingTop: '20px' }}>
                    
                    {/* TITLE ĐỘNG */}
                    <div>
                        <WrapperTitleText>
                            {searchKeyword 
                                ? `KẾT QUẢ: "${searchKeyword}"`
                                : 'TẤT CẢ SẢN PHẨM'
                            }
                        </WrapperTitleText>
                        
                        {/* Hiển thị số kết quả */}
                        {searchKeyword && searchResults && (
                            <p style={{ 
                                color: '#666', 
                                fontSize: '14px', 
                                marginTop: '10px',
                                marginLeft: '5px' 
                            }}>
                                Tìm thấy <strong>{searchResults.length}</strong> sản phẩm
                            </p>
                        )}
                    </div>

                    {/* ROW CHÍNH - SIDEBAR + PRODUCTS */}
                    <Row style={{ flexWrap: 'nowrap', marginTop: '20px' }}>
                        
                        {/* CỘT 1: NAVBAR (Sidebar) */}
                        <WrapperNavbar span={4}>
                            <NavbarComponent />
                        </WrapperNavbar>

                        {/* CỘT 2: DANH SÁCH SẢN PHẨM */}
                        <Col span={20} style={{ paddingLeft: '10px' }}>
                            {isLoadingData ? (
                                <div style={{ 
                                    textAlign: 'center', 
                                    padding: '50px',
                                    background: '#fff',
                                    borderRadius: '6px',
                                    fontSize: '18px',
                                    color: '#666'
                                }}>
                                    {searchKeyword ? 'Đang tìm kiếm...' : 'Đang tải sản phẩm...'}
                                </div>
                            ) : displayedProducts && displayedProducts.length > 0 ? (
                                <>
                                    <WrapperProduct>
                                        {displayedProducts.map(product => (
                                            <div 
                                                key={product.Book_ID} 
                                                onClick={() => navigate(`/product-details/${product.Book_ID}`)}
                                            >
                                                <CartComponent
                                                    bookId={product.Book_ID}
                                                    countInStock={product.Stock_quantity}
                                                    description={product.Collection_Description}
                                                    price={product.Price}
                                                    title={product.Title}
                                                    collection={product.Collection_Name}
                                                    image={product.Cover_URL}
                                                    category={product.Categories?.join(', ')}
                                                />
                                            </div>
                                        ))}
                                    </WrapperProduct>

                                    {/* NÚT XEM THÊM */}
                                    <div style={{ 
                                        width: '100%', 
                                        display: 'flex', 
                                        marginTop: '50px',
                                        marginBottom: '50px',
                                        justifyContent: 'center' 
                                    }}>
                                        {dataToDisplay && visibleCount < dataToDisplay.length && (
                                            <WrapperButtonMore
                                                textButton="Xem thêm"
                                                type="outline"
                                                styleButton={{
                                                    border: '1px solid rgb(11, 116, 229)',
                                                    color: 'rgb(11, 116, 229)',
                                                    width: '240px',
                                                    height: '38px',
                                                    borderRadius: '4px'
                                                }}
                                                onClick={handleLoadMore}
                                            />
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div style={{
                                    textAlign: 'center',
                                    padding: '50px',
                                    background: '#fff',
                                    borderRadius: '6px',
                                    fontSize: '18px',
                                    color: '#666'
                                }}>
                                    {searchKeyword 
                                        ? `Không tìm thấy sản phẩm nào cho "${searchKeyword}" 🕵️‍♂️`
                                        : 'Không có sản phẩm nào'
                                    }
                                </div>
                            )}
                        </Col>
                    </Row>
                </div>
            </div>
        </div>
    );
};

export default Products;