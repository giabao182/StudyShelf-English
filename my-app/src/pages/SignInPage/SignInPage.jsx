import React, { useState } from 'react';
import { EyeFilled, EyeInvisibleFilled, BookOutlined, CheckCircleFilled, LockOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom';
import axios from 'axios';
import { safeReturnPath } from '../../Services/safeReturnPath';
import { useUser } from '../../context/AuthContext';

const SignInPage = () => {
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { login, status } = useUser();

  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = safeReturnPath(location.state?.from);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (username && password && !isSubmitting) {
        handleSignIn();
      }
    }
  };

  const handleSignIn = async () => {
    if (isSubmitting) return;
    if (!username.trim() || !password) {
      setErrorMessage('Vui lòng điền đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/login`, {
        username: username.trim(),
        password: password
      });

      await login(res.data);
      navigate(returnTo, { replace: true });
    } catch (error) {
      const msg = error.response?.status === 401
        ? 'Tên đăng nhập hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.'
        : error.message || error.response?.data?.error || 'Đăng nhập không thành công. Vui lòng thử lại sau.';
      try { alert(msg); } catch (_) {}
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === 'authenticated') return <Navigate to={returnTo} replace />;

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--ss-parchment, #f4f6f3)',
      padding: '24px 16px'
    }}>
      <main id="main-content" style={{ width: '100%', maxWidth: '920px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          background: '#ffffff',
          borderRadius: '16px',
          overflow: 'hidden',
          border: '1px solid var(--ss-line)',
          boxShadow: '0 12px 40px rgba(24, 60, 49, 0.08)'
        }}>
          {/* CỘT TRÁI: FORM ĐĂNG NHẬP */}
          <div style={{ padding: '42px 38px' }} onKeyDown={handleKeyDown}>
            <span className="ss-title-box">
              ĐĂNG NHẬP HỆ THỐNG
            </span>
            <h1 style={{
              fontFamily: 'var(--ss-font-display)',
              fontSize: '32px',
              color: 'var(--ss-ink)',
              margin: '8px 0 8px',
              lineHeight: 1.2
            }}>
              Chào mừng trở lại
            </h1>
            <p style={{ color: 'var(--ss-muted)', fontSize: '14px', marginBottom: '26px' }}>
              Đăng nhập tài khoản StudyShelf để truy cập tủ sách và lộ trình học tập của bạn.
            </p>

            {errorMessage && (
              <div
                role="alert"
                style={{
                  padding: '12px 16px',
                  borderRadius: '8px',
                  background: '#fceeed',
                  color: 'var(--ss-danger)',
                  border: '1px solid #f5c6cb',
                  fontSize: '13px',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span>⚠️</span>
                <span>{errorMessage}</span>
              </div>
            )}

            <div style={{ display: 'grid', gap: '18px' }}>
              <div className="ss-field">
                <label htmlFor="signin-username" style={{ fontWeight: 600, fontSize: '13px', color: 'var(--ss-ink)' }}>
                  Tên đăng nhập hoặc Email
                </label>
                <div style={{ position: 'relative' }}>
                  <UserOutlined style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ss-muted)' }} />
                  <input
                    id="signin-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Username"
                    autoFocus
                    required
                    style={{
                      width: '100%',
                      padding: '11px 14px 11px 38px',
                      fontSize: '14px',
                      border: '1.5px solid #cad4c6',
                      borderRadius: '8px'
                    }}
                  />
                </div>
              </div>

              <div className="ss-field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label htmlFor="signin-password" style={{ fontWeight: 600, fontSize: '13px', color: 'var(--ss-ink)' }}>
                    Mật khẩu
                  </label>
                  <Link to="/forgot-password" style={{ fontSize: '12px', color: 'var(--ss-accent)', textDecoration: 'none', fontWeight: 600 }}>
                    Quên mật khẩu?
                  </Link>
                </div>
                <div style={{ position: 'relative' }}>
                  <LockOutlined style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ss-muted)' }} />
                  <input
                    id="signin-password"
                    type={isShowPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="password"
                    required
                    style={{
                      width: '100%',
                      padding: '11px 40px 11px 38px',
                      fontSize: '14px',
                      border: '1.5px solid #cad4c6',
                      borderRadius: '8px'
                    }}
                  />
                  <span
                    onClick={() => setIsShowPassword(!isShowPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      cursor: 'pointer',
                      color: 'var(--ss-muted)',
                      fontSize: '15px'
                    }}
                  >
                    {isShowPassword ? <EyeFilled /> : <EyeInvisibleFilled />}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignIn}
                disabled={!username || !password || isSubmitting}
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
                  cursor: 'pointer',
                  marginTop: '8px',
                  boxShadow: '0 4px 14px rgba(24, 60, 49, 0.25)'
                }}
              >
                {isSubmitting ? 'Đang xác thực...' : 'Đăng nhập'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '14px', fontSize: '13px', color: 'var(--ss-muted)' }}>
                Chưa có tài khoản?{' '}
                <Link to="/sign-up" style={{ color: 'var(--ss-ink)', fontWeight: 700, textDecoration: 'underline' }}>
                  Tạo tài khoản mới
                </Link>
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: BANNER THƯƠNG HIỆU STUDY SHELF */}
          <div style={{
            background: 'linear-gradient(145deg, #183c31 0%, #255848 100%)',
            color: '#ffffff',
            padding: '42px 32px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative'
          }}>
            <div>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
                padding: '8px 14px',
                marginBottom: '28px'
              }}>
                <span style={{
                  display: 'grid',
                  placeItems: 'center',
                  background: '#c8a265',
                  color: '#183c31',
                  borderRadius: '6px',
                  width: '28px',
                  height: '30px',
                  fontSize: '16px'
                }}>
                  <BookOutlined />
                </span>
                <span style={{ fontWeight: 700, letterSpacing: '0.5px', fontSize: '16px' }}>StudyShelf English</span>
              </div>

              <h2 style={{
                fontFamily: 'var(--ss-font-display)',
                fontSize: '24px',
                color: '#fff',
                marginBottom: '16px',
                lineHeight: 1.3
              }}>
                Một tủ sách phù hợp. Một bước tiến mỗi ngày.
              </h2>
              <p style={{ color: '#d3e2d6', fontSize: '13px', lineHeight: 1.6, marginBottom: '28px' }}>
                Khám phá kho sách ngoại văn chất lượng cao, bài kiểm tra trình độ thông minh và các combo tài liệu được thiết kế chuyên biệt cho người học tiếng Anh.
              </p>

              <div style={{ display: 'grid', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#eef6f0' }}>
                  <CheckCircleFilled style={{ color: '#c8a265' }} />
                  <span>Đề xuất sách chuẩn khung Cambridge & IELTS</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#eef6f0' }}>
                  <CheckCircleFilled style={{ color: '#c8a265' }} />
                  <span>Theo dõi đơn hàng & tích điểm đổi quà</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#eef6f0' }}>
                  <CheckCircleFilled style={{ color: '#c8a265' }} />
                  <span>Hỗ trợ khôi phục mật khẩu bảo mật qua Gmail</span>
                </div>
              </div>
            </div>

            <div style={{
              fontSize: '11px',
              color: 'rgba(255, 255, 255, 0.6)',
              borderTop: '1px solid rgba(255, 255, 255, 0.15)',
              paddingTop: '16px',
              marginTop: '24px'
            }}>
              StudyShelf English Bookstore • Bảo mật thông tin chuẩn mã hóa
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SignInPage;
