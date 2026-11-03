import React from 'react';
import { Link } from 'react-router-dom';

export default function ForgotPasswordPage() {
    return (
        <main className="ss-container ss-section" id="main-content">
            <div className="ss-state">
                <p className="ss-eyebrow">Account support</p>
                <h1>Hỗ trợ truy cập tài khoản</h1>
                <p>
                    Đặt lại mật khẩu trực tuyến hiện chưa khả dụng. Vui lòng liên hệ
                    người quản trị cửa hàng để được hỗ trợ xác minh tài khoản.
                </p>
                <Link className="ss-button" to="/sign-in">Quay lại đăng nhập</Link>
            </div>
        </main>
    );
}
