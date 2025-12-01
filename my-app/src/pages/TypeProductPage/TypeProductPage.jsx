import React, { useState, useEffect } from 'react';
import { Row, Pagination, Col } from 'antd';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import NavbarComponent from '../../hooks/components/NavbarComponent/NavbarComponent';
import CartComponent from '../../hooks/components/CartComponent/CartComponent';
import * as ProductService from '../../Services/ProductService';
import { WrapperProduct, WrapperNavbar, Loading, WrapperTypeProducts } from './style.js';
import TypeProduct from '../../hooks/components/TypeProduct/TypeProduct'

const TypeProductPage = () => {
    const { type } = useParams(); // Lấy type từ URL nếu có
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(12); // Số sản phẩm mỗi trang
    const arr = ['Sách Ngoại Văn', 'Sách Thiếu Nhi', 'Sách Giáo Khoa', 'Sách Kinh Tế', 'Sách Khoa Học Công Nghệ', 'Truyện Tranh Manga', 'Ebook', 'Danh Mục Khác']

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
        staleTime: 5000
    });

    // ==================== LỌC SẢN PHẨM THEO TYPE ====================
    const filteredProducts = React.useMemo(() => {
        if (!products) return [];
        
        // Nếu có type trong URL, lọc theo type
        if (type) {
            return products.filter(product => 
                product.Categories?.some(cat => 
                    cat.toLowerCase().includes(type.toLowerCase())
                ) ||
                product.Collection_Name?.toLowerCase().includes(type.toLowerCase())
            );
        }
        
        // Nếu không có type, trả về tất cả
        return products;
    }, [products, type]);

    // ==================== PHÂN TRANG ====================
    const totalProducts = filteredProducts.length;
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const displayedProducts = filteredProducts.slice(startIndex, endIndex);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        // Scroll to top khi chuyển trang
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Reset page khi thay đổi type
    useEffect(() => {
        setCurrentPage(1);
    }, [type]);

    // ==================== RENDER ====================
    return (
    <div>
        <div style={{width: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'center'}}>
            <WrapperTypeProducts>
                {arr.map((item) => {
                return (
                    <TypeProduct name={item} key={item}/>
                )
                })}
            </WrapperTypeProducts>
        </div>
        <div style={{ paddingTop: '10px', padding: '0 120px', background: '#efefef', minHeight: '100vh' }}>
            <Row style={{ flexWrap: 'nowrap', paddingTop: '20px' }}>
                
                {/* SIDEBAR - NAVBAR */}
                <WrapperNavbar span={4}>
                    <NavbarComponent />
                </WrapperNavbar>

                {/* MAIN CONTENT - PRODUCTS */}
                <Col span={20}>
                    {/* HEADER - HIỂN THỊ DANH MỤC */}
                    {type && (
                        <div style={{
                            background: '#fff',
                            padding: '15px 20px',
                            borderRadius: '6px',
                            marginBottom: '20px',
                            marginLeft: '10px'
                        }}>
                            <h2 style={{
                                margin: 0,
                                fontSize: '20px',
                                color: '#333',
                                textTransform: 'uppercase'
                            }}>
                                {type}
                            </h2>
                            <p style={{ 
                                margin: '5px 0 0', 
                                color: '#666',
                                fontSize: '14px'
                            }}>
                                Tìm thấy {totalProducts} sản phẩm
                            </p>
                        </div>
                    )}

                    {/* LOADING STATE */}
                    {isLoading ? (
                        <Loading>Đang tải sản phẩm...</Loading>
                    ) : (
                        <>
                            {/* PRODUCT GRID */}
                            {displayedProducts.length > 0 ? (
                                <>
                                    <WrapperProduct>
                                        {displayedProducts.map(product => (
                                            <CartComponent
                                                key={product.Book_ID}
                                                bookId={product.Book_ID}
                                                countInStock={product.Stock_quantity}
                                                description={product.Collection_Description}
                                                price={product.Price}
                                                title={product.Title}
                                                collection={product.Collection_Name}
                                                image={product.Cover_URL}
                                                category={product.Categories?.join(', ')}
                                            />
                                        ))}
                                    </WrapperProduct>

                                    {/* PAGINATION */}
                                    {totalProducts > pageSize && (
                                        <Pagination
                                            current={currentPage}
                                            total={totalProducts}
                                            pageSize={pageSize}
                                            onChange={handlePageChange}
                                            showSizeChanger={false}
                                            showTotal={(total, range) => 
                                                `${range[0]}-${range[1]} của ${total} sản phẩm`
                                            }
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'center',
                                                marginTop: '30px',
                                                marginBottom: '30px',
                                                marginLeft: '10px'
                                            }}
                                        />
                                    )}
                                </>
                            ) : (
                                <div style={{
                                    textAlign: 'center',
                                    padding: '50px',
                                    background: '#fff',
                                    borderRadius: '6px',
                                    marginLeft: '10px'
                                }}>
                                    <p style={{ 
                                        fontSize: '18px', 
                                        color: '#666',
                                        margin: 0 
                                    }}>
                                        Không tìm thấy sản phẩm nào {type && `trong danh mục "${type}"`}
                                    </p>
                                </div>
                            )}
                        </>
                    )}
                </Col>
            </Row>
        </div>
        </div>
    );
};

export default TypeProductPage