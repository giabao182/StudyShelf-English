import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Dropdown } from 'antd';
import { BookOutlined, SearchOutlined, ShoppingOutlined, UserOutlined, DownOutlined } from '@ant-design/icons';
import { useUser } from '../../../context/AuthContext';
import { resetUser } from '../../../redux/slide/userSlide';
import httpClient from '../../../Services/httpClient';

export default function HeaderComponent({ isHiddenSearch = false, isHiddenCart = false }) {
    const user = useSelector(state => state.user);
    const auth = useUser();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [count, setCount] = useState(0);
    const token = user?.access_token;
    useEffect(() => {
        let active = true;
        let controller;
        const fetchCart = async () => {
            controller?.abort();
            controller = new AbortController();
            const { signal } = controller;
            if (!token) { setCount(0); return; }
            try {
                const { data } = await httpClient.get('/cart', { signal });
                if (!active || signal.aborted) return;
                const items = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [];
                setCount(items.reduce((sum, item) => {
                    const quantity = Number(item.quantity ?? item.Quantity);
                    return sum + (Number.isSafeInteger(quantity) && quantity > 0 ? quantity : 0);
                }, 0));
            } catch { if (active && !signal.aborted) setCount(0); }
        };
        setCount(0);
        fetchCart();
        window.addEventListener('cartUpdated', fetchCart);
        return () => {
            active = false;
            controller?.abort();
            window.removeEventListener('cartUpdated', fetchCart);
        };
    }, [token]);
    const logout = () => { dispatch(resetUser()); auth?.logout?.(); navigate('/'); };
    const items = [
        { key: '/profile', label: 'Thông tin cá nhân' },
        { key: '/learning-profile', label: 'Hồ sơ học tập' },
        { key: '/my-order', label: 'Đơn hàng của tôi' },
        { key: '/wishlist', label: 'Sách yêu thích' },
        { key: '/history', label: 'Lịch sử xem sách' },
        ...(user?.isAdmin === true || user?.isAdmin === 1 ? [{ key: '/system/admin', label: 'Quản trị cửa hàng' }] : []),
        { type: 'divider' }, { key: 'logout', label: 'Đăng xuất', danger: true },
    ];
    return <header className="ss-header"><a className="ss-skip" href="#main-content">Đến nội dung chính</a><div className="ss-container ss-header-top"><Link to="/" className="ss-brand" aria-label="StudyShelf English — Trang chủ"><span className="ss-brand-mark"><BookOutlined aria-hidden="true" /></span><span>StudyShelf<small>English bookstore</small></span></Link>{!isHiddenSearch && <form className="ss-search" role="search" onSubmit={event => { event.preventDefault(); const q = search.trim(); navigate(q ? `/products?${new URLSearchParams({ search: q })}` : '/products'); }}><label className="ss-sr" htmlFor="site-search">Tìm sách, tác giả hoặc ISBN</label><input id="site-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Tìm sách, tác giả hoặc ISBN…" type="search" maxLength="200" /><button type="submit" aria-label="Tìm kiếm"><SearchOutlined /></button></form>}<div className="ss-header-actions">{token ? <Dropdown menu={{ items, onClick: ({ key }) => key === 'logout' ? logout() : navigate(key) }} trigger={['click']}><button type="button" className="ss-account-button" aria-label="Mở menu tài khoản"><UserOutlined /><span className="ss-account-label">{user.first_name || user.name || 'Tài khoản'}</span><DownOutlined /></button></Dropdown> : <Link className="ss-icon-link" to="/sign-in"><UserOutlined /><span className="ss-account-label">Đăng nhập</span></Link>}{!isHiddenCart && <Link className="ss-icon-link" to="/cart" aria-label={`Giỏ hàng, ${count} sản phẩm`}><ShoppingOutlined /><span className="ss-count" aria-hidden="true">{count}</span></Link>}</div></div><nav className="ss-container ss-nav" aria-label="Điều hướng chính"><NavLink to="/" end>Trang chủ</NavLink><NavLink to="/products">Khám phá sách</NavLink><NavLink to="/recommendations">Chọn sách theo mục tiêu</NavLink><span className="ss-nav-note">Một tủ sách phù hợp. Một bước tiến mỗi ngày.</span></nav></header>;
}
