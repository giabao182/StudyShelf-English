import React from 'react'
import { Col, Badge } from 'antd';
import { WrapperHeader, WrapperHeaderAccount, WrapperTextHeader, WrapperTextHeaderSmall, WrapperBorderCursor } from './style.js';
import {
  UserOutlined,
  CaretDownOutlined,
  ShoppingCartOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useUser } from '../../../context/AuthContext.jsx';
import { useDispatch } from 'react-redux';
import { resetUser } from '../../../redux/slide/userSlide.js';
import { useState, useEffect, useRef } from 'react';
import Search from 'antd/es/input/Search.js';
import axios from 'axios';

const HeaderComponent = ({isHiddenSearch = false, isHiddenCart = false}) => {
    const navigate = useNavigate();
    const user = useSelector((state) => state.user);
    const {  logout } = useUser() ;
    const dispatch = useDispatch();
    const [isOpen, setIsOpen] = useState(false);
    const [cartCounter, setCartCounter] = useState(0);
    const dropdownRef = useRef(null);

    // Lấy số lượng sản phẩm trong giỏ hàng
    useEffect(() => {
        const fetchCartCount = async () => {
            try {
                const token = user?.access_token || localStorage.getItem('access_token');
                if (!token) {
                    setCartCounter(0);
                    return;
                }

                const res = await axios.get(`${process.env.REACT_APP_API_URL}/cart`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                const items = Array.isArray(res.data) 
                    ? res.data 
                    : (res.data.items || []);

                // Tính tổng số lượng sản phẩm (sum của Quantity)
                const totalQuantity = items.reduce((sum, item) => sum + (item.Quantity || 0), 0);
                setCartCounter(totalQuantity);
            } catch (error) {
                setCartCounter(0);
            }
        };

        if (user?.access_token) {
            fetchCartCount();
        } else {
            setCartCounter(0);
        }

        // Listen cho event update giỏ hàng
        const handleCartUpdate = () => {
            fetchCartCount();
        };

        window.addEventListener('cartUpdated', handleCartUpdate);

        return () => {
            window.removeEventListener('cartUpdated', handleCartUpdate);
        };
    }, [user?.access_token]);

    // Đóng menu khi click ra ngoài
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const handleLogout = () => {
        setIsOpen(false);
        dispatch(resetUser());
        logout(); 
        navigate('/');
    };
    
    const onSearch = (value) => {
        if (value.trim()) {
            navigate(`/products?search=${value}`);
        } else {
            navigate('/products');
        }
    };

    const handleGoToCart = () => {
        navigate('/cart');
    };
    
    const handleNavigateLogin = () => {
       navigate('/sign-in') 
    }

    const handleAdmin = () => {
        setIsOpen(false);
        navigate('/system/admin')
    }

    const handleProfileClick = (e) => {
        e.stopPropagation();
        setIsOpen(false);
        navigate('/profile');
    };

    const handleLogoutClick = (e) => {
        e.stopPropagation();
        handleLogout();
    };

    const handleAdminClick = (e) => {
        e.stopPropagation();
        handleAdmin();
    };

    console.log('user', user);
    console.log('cartCounter', cartCounter);
    
    return (
    <div>
        <WrapperHeader style={{ justifyContent: isHiddenSearch && isHiddenCart ? 'space-between' : 'unset'}}>
        <Col span={5} >
            <WrapperTextHeader 
                onClick={() => navigate('/')} 
                style={{ cursor: 'pointer' }} 
            > 
                KURO'S BOOKHUB
            </WrapperTextHeader>
        </Col>
        {!isHiddenSearch && (
            <Col span={13}  >
                <Search
                placeholder="Tìm kiếm sách, tác giả..."
                allowClear
                enterButton="Tìm kiếm"
                size="large"
                onSearch={onSearch}
                style={{ width: 650, display: 'flex', alignItems: 'center' }}
            />
            </Col>
        )}

        <Col span={6} style={{display: 'flex', gap: '40px', alignItems: 'center'}}>
            <WrapperHeaderAccount>
                <UserOutlined style = {{fontSize: '30px', color: '#fff'}}/>
                {user?.name ? (
                    <div 
                        ref={dropdownRef}
                        style={{cursor: 'pointer', position: 'relative'}} 
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        <div style={{color: '#fff', fontWeight: 'bold'}}> 
                            {user.fullname} <CaretDownOutlined style={{fontSize: '12px', marginLeft: '4px'}}/>
                        </div> 

                        {isOpen && (
                            <div 
                                style={{ 
                                    position: 'absolute', 
                                    top: '40px', 
                                    right: 0, 
                                    backgroundColor: 'white', 
                                    padding: '10px', 
                                    border: '1px solid #ccc', 
                                    borderRadius: '4px',
                                    zIndex: 1000,
                                    width: '200px',
                                    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
                                }}
                            >
                                <WrapperBorderCursor 
                                    onClick={handleProfileClick}
                                    style={{ color: '#000', padding: '5px 0', borderBottom: '1px solid #eee', whiteSpace: 'nowrap' }}
                                >
                                    Thông tin tài khoản
                                </WrapperBorderCursor>

                                <WrapperBorderCursor 
                                    onClick={() => navigate(`/wishlist`)}
                                    style={{ color: '#000', padding: '5px 0', borderBottom: '1px solid #eee', whiteSpace: 'nowrap' }}
                                >
                                    Danh sách yêu thích
                                </WrapperBorderCursor>
                                
                                <WrapperBorderCursor 
                                    onClick={() => navigate(`/history`)}
                                    style={{ color: '#000', padding: '5px 0', borderBottom: '1px solid #eee', whiteSpace: 'nowrap' }}
                                >
                                    Lịch sử duyệt sách và tìm kiếm
                                </WrapperBorderCursor>

                                {user?.isAdmin && (      
                                <WrapperBorderCursor 
                                    onClick={handleAdminClick}
                                    style={{ color: 'red', padding: '5px 0', marginTop: '5px' }}
                                >
                                    Quản lý hệ thống
                                </WrapperBorderCursor>
                                )}

                                <WrapperBorderCursor 
                                    onClick={handleLogoutClick}
                                    style={{ color: 'red', padding: '5px 0', marginTop: '5px' }}
                                >
                                    Đăng xuất
                                </WrapperBorderCursor>
                                
                            </div>
                        )}
                    </div>
                )
                : (
                <div onClick={handleNavigateLogin} style={{cursor: 'pointer'}}>
                    <WrapperTextHeaderSmall>Đăng nhập/Đăng ký</WrapperTextHeaderSmall>
                    <div>
                        <WrapperTextHeaderSmall>
                            Tài Khoản
                            <CaretDownOutlined />
                        </WrapperTextHeaderSmall>
                    </div>
                </div>
                )}
            </WrapperHeaderAccount>
            {!isHiddenCart && (
                <div 
                    onClick={handleGoToCart} 
                    style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        cursor: 'pointer',
                        gap: '6px'
                    }}
                >
                    <Badge count={cartCounter} size="small">
                        <ShoppingCartOutlined 
                            style={{ fontSize: '30px', color: '#fff' }} 
                        />
                    </Badge>
                    <WrapperTextHeaderSmall> Giỏ hàng </WrapperTextHeaderSmall>
                </div>
            )}
        </Col>
        </WrapperHeader>
    </div>
  )
}

export default HeaderComponent