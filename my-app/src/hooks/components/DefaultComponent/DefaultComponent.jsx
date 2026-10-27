import React from 'react';
import { Link } from 'react-router-dom';
import HeaderComponent from '../HeaderComponents/HeaderComponent';

export default function DefaultComponent({ children }) {
    return <div className="ss-site"><HeaderComponent /><main className="ss-main" id="main-content" tabIndex={-1}>{children}</main><footer className="ss-footer"><div className="ss-container"><div className="ss-footer-top"><div><h2>StudyShelf English</h2><p>Sách cho mục tiêu của bạn. Bắt đầu từ nhu cầu, chọn tài liệu phù hợp và xây dựng thói quen học mỗi ngày.</p></div><div><h3>Khám phá</h3><Link to="/products">Tủ sách</Link><Link to="/recommendations">Chọn sách theo mục tiêu</Link></div><div><h3>Tài khoản</h3><Link to="/profile">Hồ sơ cá nhân</Link><Link to="/my-order">Đơn hàng của tôi</Link><Link to="/cart">Giỏ hàng</Link></div></div><div className="ss-footer-bottom"><span>© {new Date().getFullYear()} StudyShelf English</span><span>Phiên bản học tập · Đặt hàng và thanh toán mô phỏng</span></div></div></footer></div>;
}
