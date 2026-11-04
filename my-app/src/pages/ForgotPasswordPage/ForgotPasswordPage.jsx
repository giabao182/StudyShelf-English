import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import HeaderComponent from '../../hooks/components/HeaderComponents/HeaderComponent';

export default function ForgotPasswordPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const tokenFromUrl = searchParams.get('token');

    // States: 'request_otp' | 'verify_and_reset' | 'success'
    const [step, setStep] = useState(tokenFromUrl ? 'verify_and_reset' : 'request_otp');
    const [identifier, setIdentifier] = useState('');
    const [email, setEmail] = useState('');
    const [maskedEmail, setMaskedEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [otpHint, setOtpHint] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    
    // Status & Feedback
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [supportOpen, setSupportOpen] = useState(false);
    const [supportName, setSupportName] = useState('');
    const [supportEmail, setSupportEmail] = useState('');
    const [supportMsg, setSupportMsg] = useState('');
    const [supportLoading, setSupportLoading] = useState(false);

    useEffect(() => {
        if (tokenFromUrl) {
            setStep('verify_and_reset');
        }
    }, [tokenFromUrl]);

    const handleRequestOtp = async (e) => {
        if (e) e.preventDefault();
        if (!identifier.trim()) {
            setFeedback({ type: 'error', message: 'Vui lòng nhập email hoặc tên đăng nhập của bạn.' });
            return;
        }

        setLoading(true);
        setFeedback(null);

        try {
            const res = await axios.post(`${process.env.REACT_APP_API_URL}/forgot-password`, {
                email: identifier.trim()
            });

            setEmail(res.data.email || identifier.trim());
            setMaskedEmail(res.data.maskedEmail || res.data.email || identifier.trim());
            if (res.data.otpHint) {
                setOtpHint(res.data.otpHint);
            }
            setStep('verify_and_reset');
            setFeedback({
                type: 'success',
                message: res.data.message || 'Mã xác thực OTP đã được gửi đến email liên kết của bạn qua Gmail.'
            });
        } catch (error) {
            const msg = error.response?.data?.error || error.response?.data?.message || 'Không thể gửi mã xác thực. Vui lòng kiểm tra lại thông tin.';
            setFeedback({ type: 'error', message: msg });
        } finally {
            setLoading(false);
        }
    };

    const fetchLatestOtp = async () => {
        try {
            const res = await axios.get(`${process.env.REACT_APP_API_URL}/support/recent-emails`);
            if (res.data.emails && res.data.emails.length > 0) {
                const code = res.data.emails[0].otp;
                if (code) {
                    setOtpHint(code);
                    setOtp(code);
                    setFeedback({ type: 'success', message: `Đã tự động lấy mã OTP mới nhất: ${code}` });
                }
            }
        } catch (err) {
            console.error('Error fetching latest OTP:', err);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (!tokenFromUrl && !otp.trim()) {
            setFeedback({ type: 'error', message: 'Vui lòng nhập mã xác thực OTP gồm 6 chữ số.' });
            return;
        }
        if (!newPassword || newPassword.length < 6) {
            setFeedback({ type: 'error', message: 'Mật khẩu mới phải có tối thiểu 6 ký tự.' });
            return;
        }
        if (newPassword !== confirmPassword) {
            setFeedback({ type: 'error', message: 'Mật khẩu xác nhận không khớp.' });
            return;
        }

        setLoading(true);
        setFeedback(null);

        try {
            const payload = tokenFromUrl
                ? { token: tokenFromUrl, newPassword }
                : { email: email.trim(), otp: otp.trim(), newPassword };

            const res = await axios.post(`${process.env.REACT_APP_API_URL}/reset-password`, payload);
            setStep('success');
            setFeedback({
                type: 'success',
                message: res.data.message || 'Mật khẩu của bạn đã được cập nhật thành công!'
            });
        } catch (error) {
            const msg = error.response?.data?.error || error.response?.data?.message || 'Không thể đặt lại mật khẩu. Vui lòng thử lại.';
            setFeedback({ type: 'error', message: msg });
        } finally {
            setLoading(false);
        }
    };

    const handleSendSupport = async (e) => {
        e.preventDefault();
        if (!supportEmail.trim() || !supportMsg.trim()) {
            alert('Vui lòng điền email và nội dung cần hỗ trợ.');
            return;
        }

        setSupportLoading(true);
        try {
            await axios.post(`${process.env.REACT_APP_API_URL}/support/contact`, {
                name: supportName.trim() || 'Khách hàng',
                email: supportEmail.trim(),
                subject: 'Hỗ trợ tài khoản và mật khẩu',
                message: supportMsg.trim()
            });
            alert('Yêu cầu hỗ trợ đã được gửi thành công! Ban quản trị StudyShelf sẽ liên hệ lại qua Gmail sớm nhất.');
            setSupportOpen(false);
            setSupportMsg('');
        } catch (err) {
            alert(err.response?.data?.error || 'Chưa thể gửi tin nhắn hỗ trợ. Vui lòng thử lại sau.');
        } finally {
            setSupportLoading(false);
        }
    };

    return (
        <>
            <HeaderComponent isHiddenSearch isHiddenCart />
            <main className="ss-container ss-section ss-main" id="main-content" style={{ maxWidth: '640px', margin: '40px auto' }}>
                <div style={{
                    background: '#ffffff',
                    border: '1px solid var(--ss-line)',
                    borderRadius: '16px',
                    padding: '38px 34px',
                    boxShadow: '0 10px 35px rgba(24, 60, 49, 0.07)'
                }}>
                    <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <span className="ss-title-box">
                                BẢO MẬT & HỖ TRỢ GMAIL
                            </span>
                        </div>
                        <h1 style={{ fontSize: '28px', color: 'var(--ss-ink)', margin: '8px 0 10px', fontFamily: 'var(--ss-font-display)' }}>
                            {step === 'success' ? 'Đổi mật khẩu thành công!' : 'Khôi phục mật khẩu qua Gmail'}
                        </h1>
                        <p style={{ color: 'var(--ss-muted)', fontSize: '14px', margin: 0 }}>
                            {step === 'request_otp' && 'Nhập email hoặc tên đăng nhập để nhận mã OTP xác thực qua Gmail.'}
                            {step === 'verify_and_reset' && `Nhập mã xác thực gửi đến ${maskedEmail || email || 'hộp thư của bạn'} và tạo mật khẩu mới.`}
                            {step === 'success' && 'Tài khoản của bạn đã được cập nhật mật khẩu mới an toàn.'}
                        </p>
                    </div>

                    {feedback && (
                        <div
                            role="alert"
                            style={{
                                padding: '14px 18px',
                                borderRadius: '8px',
                                marginBottom: '20px',
                                fontSize: '14px',
                                background: feedback.type === 'success' ? '#e6f4ea' : '#fceeed',
                                color: feedback.type === 'success' ? '#137333' : '#a52d31',
                                border: `1px solid ${feedback.type === 'success' ? '#b7e1cd' : '#f5c6cb'}`,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                        >
                            <span>{feedback.type === 'success' ? '✓' : '⚠️'}</span>
                            <span>{feedback.message}</span>
                        </div>
                    )}

                    {/* BƯỚC 1: YÊU CẦU MÃ OTP */}
                    {step === 'request_otp' && (
                        <div onKeyDown={(e) => { if (e.key === 'Enter' && !loading && identifier.trim()) handleRequestOtp(e); }} style={{ display: 'grid', gap: '18px' }}>
                            <div className="ss-field">
                                <label htmlFor="identifier" style={{ fontWeight: 600, fontSize: '14px', color: 'var(--ss-ink)' }}>
                                    Địa chỉ Gmail / Email hoặc Username
                                </label>
                                <input
                                    id="identifier"
                                    type="text"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    placeholder="ví dụ: alice@mail.com hoặc alice_n"
                                    required
                                    autoFocus
                                    style={{
                                        width: '100%',
                                        padding: '12px 14px',
                                        fontSize: '15px',
                                        border: '1.5px solid #cad4c6',
                                        borderRadius: '8px',
                                        transition: 'border-color 0.2s'
                                    }}
                                />
                            </div>

                            <button
                                type="button"
                                onClick={handleRequestOtp}
                                className="ss-button"
                                disabled={loading || !identifier.trim()}
                                style={{
                                    width: '100%',
                                    padding: '13px',
                                    fontSize: '15px',
                                    background: 'var(--ss-ink)',
                                    color: '#ffffff',
                                    borderRadius: '8px',
                                    border: 'none',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 12px rgba(24, 60, 49, 0.2)'
                                }}
                            >
                                {loading ? 'Đang gửi mã qua Gmail...' : '✉️ Gửi mã xác thực qua Gmail'}
                            </button>

                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '13px' }}>
                                <Link to="/sign-in" style={{ color: 'var(--ss-ink)', textDecoration: 'none', fontWeight: 600 }}>
                                    ← Quay lại đăng nhập
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setSupportOpen(!supportOpen)}
                                    style={{ background: 'none', border: 'none', color: 'var(--ss-accent)', cursor: 'pointer', padding: 0, fontWeight: 600 }}
                                >
                                    Cần hỗ trợ trực tiếp?
                                </button>
                            </div>
                        </div>
                    )}

                    {/* BƯỚC 2: NHẬP OTP VÀ ĐẶT MẬT KHẨU MỚI */}
                    {step === 'verify_and_reset' && (
                        <div onKeyDown={(e) => { if (e.key === 'Enter' && !loading && (tokenFromUrl || otp) && newPassword) handleResetPassword(e); }} style={{ display: 'grid', gap: '16px' }}>
                            {/* HỘP HIỂN THỊ MÃ OTP NẾU CHƯA NHẬN ĐƯỢC QUA GMAIL */}
                            {otpHint ? (
                                <div style={{
                                    background: 'linear-gradient(135deg, #e6f4ea 0%, #f0fdf4 100%)',
                                    border: '1.5px solid #2d6a4f',
                                    borderRadius: '10px',
                                    padding: '16px 18px',
                                    margin: '6px 0 12px',
                                    boxShadow: '0 2px 8px rgba(45, 106, 79, 0.1)'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                                        <div>
                                            <div style={{ fontSize: '13px', fontWeight: 700, color: '#1b4332' }}>
                                                Mã xác thực OTP của bạn là:
                                            </div>
                                            <div style={{ fontSize: '26px', fontWeight: 'bold', letterSpacing: '6px', color: '#2d6a4f', margin: '4px 0' }}>
                                                {otpHint}
                                            </div>
                                            <div style={{ fontSize: '11px', color: '#52796f' }}>
                                                (Mã sẵn sàng sử dụng; nếu muốn gửi trực tiếp vào hộp thư Gmail thật, cấu hình GMAIL_USER và GMAIL_PASS trong file .env)
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setOtp(otpHint)}
                                            style={{
                                                background: '#1b4332',
                                                color: '#ffffff',
                                                border: 'none',
                                                padding: '8px 14px',
                                                borderRadius: '6px',
                                                fontSize: '13px',
                                                fontWeight: 600,
                                                cursor: 'pointer'
                                            }}
                                        >
                                            ✓ Tự động điền mã
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div style={{ margin: '4px 0 10px', textAlign: 'center' }}>
                                    <button
                                        type="button"
                                        onClick={fetchLatestOtp}
                                        style={{
                                            background: '#f8faf7',
                                            border: '1px dashed #b17848',
                                            borderRadius: '6px',
                                            color: 'var(--ss-accent)',
                                            padding: '8px 16px',
                                            fontSize: '13px',
                                            fontWeight: 600,
                                            cursor: 'pointer'
                                        }}
                                    >
                                        🔍 Chưa nhận được mã trong hòm thư? Bấm để lấy mã ngay
                                    </button>
                                </div>
                            )}

                            {!tokenFromUrl && (
                                <div className="ss-field">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <label htmlFor="otp" style={{ fontWeight: 600, fontSize: '14px', color: 'var(--ss-ink)' }}>
                                            Mã xác thực OTP (6 chữ số)
                                        </label>
                                        <button
                                            type="button"
                                            onClick={(e) => handleRequestOtp(e)}
                                            style={{ background: 'none', border: 'none', color: 'var(--ss-accent)', fontSize: '12px', cursor: 'pointer', fontWeight: 600 }}
                                        >
                                            Gửi lại mã
                                        </button>
                                    </div>
                                    <input
                                        id="otp"
                                        type="text"
                                        maxLength="6"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                        placeholder="Nhập 6 số xác thực"
                                        required
                                        autoFocus
                                        style={{
                                            letterSpacing: '5px',
                                            fontSize: '20px',
                                            fontWeight: 'bold',
                                            textAlign: 'center',
                                            padding: '12px',
                                            border: '1.5px solid #cad4c6',
                                            borderRadius: '8px'
                                        }}
                                    />
                                </div>
                            )}

                            <div className="ss-field">
                                <label htmlFor="newPassword" style={{ fontWeight: 600, fontSize: '14px', color: 'var(--ss-ink)' }}>
                                    Mật khẩu mới
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        id="newPassword"
                                        type={showPassword ? 'text' : 'password'}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="Tối thiểu 6 ký tự"
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '11px 14px',
                                            fontSize: '14px',
                                            border: '1.5px solid #cad4c6',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={{
                                            position: 'absolute',
                                            right: '12px',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            background: 'none',
                                            border: 'none',
                                            color: 'var(--ss-muted)',
                                            cursor: 'pointer',
                                            fontSize: '12px'
                                        }}
                                    >
                                        {showPassword ? 'Ẩn' : 'Hiện'}
                                    </button>
                                </div>
                            </div>

                            <div className="ss-field">
                                <label htmlFor="confirmPassword" style={{ fontWeight: 600, fontSize: '14px', color: 'var(--ss-ink)' }}>
                                    Xác nhận mật khẩu mới
                                </label>
                                <input
                                    id="confirmPassword"
                                    type={showPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Nhập lại mật khẩu mới"
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '11px 14px',
                                        fontSize: '14px',
                                        border: '1.5px solid #cad4c6',
                                        borderRadius: '8px'
                                    }}
                                />
                            </div>

                            <button
                                type="button"
                                onClick={handleResetPassword}
                                className="ss-button"
                                disabled={loading || (!tokenFromUrl && !otp) || !newPassword}
                                style={{
                                    width: '100%',
                                    padding: '13px',
                                    fontSize: '15px',
                                    background: 'var(--ss-ink)',
                                    color: '#ffffff',
                                    borderRadius: '8px',
                                    border: 'none',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    marginTop: '8px',
                                    boxShadow: '0 4px 12px rgba(24, 60, 49, 0.2)'
                                }}
                            >
                                {loading ? 'Đang cập nhật mật khẩu...' : 'Đặt lại mật khẩu'}
                            </button>

                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '13px' }}>
                                <button
                                    type="button"
                                    onClick={() => { setStep('request_otp'); setFeedback(null); }}
                                    style={{ background: 'none', border: 'none', color: 'var(--ss-ink)', cursor: 'pointer', padding: 0, fontWeight: 600 }}
                                >
                                    ← Nhập lại email khác
                                </button>
                                <Link to="/sign-in" style={{ color: 'var(--ss-muted)', textDecoration: 'none' }}>
                                    Hủy bỏ
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* BƯỚC 3: THÀNH CÔNG */}
                    {step === 'success' && (
                        <div style={{ textAlign: 'center', padding: '16px 0' }}>
                            <div style={{
                                width: '70px',
                                height: '70px',
                                borderRadius: '50%',
                                background: '#e6f4ea',
                                color: '#137333',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '36px',
                                margin: '0 auto 20px',
                                border: '2px solid #a8dab5'
                            }}>
                                ✓
                            </div>
                            <p style={{ color: 'var(--ss-text)', fontSize: '16px', marginBottom: '24px', lineHeight: 1.6 }}>
                                Mật khẩu của bạn đã được thay đổi an toàn. Bạn có thể sử dụng mật khẩu mới này để đăng nhập ngay bây giờ.
                            </p>
                            <button
                                type="button"
                                onClick={() => navigate('/sign-in')}
                                className="ss-button"
                                style={{
                                    width: '100%',
                                    padding: '13px',
                                    fontSize: '15px',
                                    background: 'var(--ss-ink)',
                                    color: '#ffffff',
                                    borderRadius: '8px',
                                    border: 'none',
                                    fontWeight: 'bold',
                                    boxShadow: '0 4px 12px rgba(24, 60, 49, 0.2)'
                                }}
                            >
                                Đăng nhập ngay
                            </button>
                        </div>
                    )}

                    {/* FORM LIÊN HỆ HỖ TRỢ GMAIL TÙY CHỌN */}
                    {supportOpen && (
                        <div style={{
                            marginTop: '28px',
                            paddingTop: '20px',
                            borderTop: '1px dashed var(--ss-line)',
                            background: '#f9fafb',
                            padding: '18px',
                            borderRadius: '10px'
                        }}>
                            <h3 style={{ fontSize: '16px', color: 'var(--ss-ink)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                💬 Gửi yêu cầu hỗ trợ qua Gmail
                            </h3>
                            <form onSubmit={handleSendSupport} style={{ display: 'grid', gap: '10px' }}>
                                <input
                                    type="text"
                                    placeholder="Họ và tên của bạn"
                                    value={supportName}
                                    onChange={(e) => setSupportName(e.target.value)}
                                    style={{ padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--ss-line)', fontSize: '13px' }}
                                />
                                <input
                                    type="email"
                                    placeholder="Địa chỉ Gmail của bạn để nhận phản hồi"
                                    value={supportEmail}
                                    onChange={(e) => setSupportEmail(e.target.value)}
                                    required
                                    style={{ padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--ss-line)', fontSize: '13px' }}
                                />
                                <textarea
                                    rows="3"
                                    placeholder="Mô tả sự cố hoặc yêu cầu hỗ trợ của bạn..."
                                    value={supportMsg}
                                    onChange={(e) => setSupportMsg(e.target.value)}
                                    required
                                    style={{ padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--ss-line)', fontSize: '13px' }}
                                />
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                    <button
                                        type="button"
                                        onClick={() => setSupportOpen(false)}
                                        style={{ padding: '7px 14px', borderRadius: '6px', border: '1px solid var(--ss-line)', background: '#fff', fontSize: '13px', cursor: 'pointer' }}
                                    >
                                        Đóng
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={supportLoading}
                                        style={{ padding: '7px 16px', borderRadius: '6px', border: 'none', background: 'var(--ss-accent)', color: '#fff', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer' }}
                                    >
                                        {supportLoading ? 'Đang gửi...' : 'Gửi yêu cầu'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
