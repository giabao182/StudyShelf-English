import React, { useState } from 'react';
import { EyeFilled, EyeInvisibleFilled, BookOutlined, CheckCircleFilled, UserOutlined, MailOutlined, LockOutlined, IdcardOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const SignUpPage = () => {
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [isShowConfirmPassword, setIsShowConfirmPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [fName, setFName] = useState('');
  const [lName, setLName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const navigate = useNavigate();

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (username && fName && lName && email && password && confirmPassword && !isSubmitting) {
        handleSignUp();
      }
    }
  };

  const handleSignUp = async () => {
    if (isSubmitting) return;

    if (!username.trim() || !fName.trim() || !lName.trim() || !email.trim() || !password) {
      setErrorMessage('Vui lòng điền đầy đủ các thông tin bắt buộc.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không khớp. Vui lòng kiểm tra lại!');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Mật khẩu phải có độ dài tối thiểu 6 ký tự.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/register`, {
        username: username.trim(),
        password: password,
        email: email.trim(),
        first_name: fName.trim(),
        last_name: lName.trim()
      });

      alert('Đăng ký tài khoản thành công! Bạn có thể đăng nhập ngay.');
      navigate('/sign-in');
    } catch (error) {
      console.error('Lỗi đăng ký:', error);
      setErrorMessage(
        error.response?.data?.error ||
        error.response?.data?.message ||
        'Đăng ký thất bại. Tên đăng nhập hoặc địa chỉ email có thể đã tồn tại!'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--ss-parchment, #f4f6f3)',
      padding: '24px 16px'
    }}>
      <main className="ss-container ss-section ss-main" id="main-content" style={{ width: '100%', maxWidth: '980px', margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.25fr 1fr',
          background: '#ffffff',
          borderRadius: '16px',
          overflow: 'hidden',
          border: '1px solid var(--ss-line)',
          boxShadow: '0 12px 40px rgba(24, 60, 49, 0.08)'
        }}>
          {/* CỘT TRÁI: FORM ĐĂNG KÝ */}
          <div style={{ padding: '38px 36px' }} onKeyDown={handleKeyDown}>
            <span className="ss-title-box">
              TẠO TÀI KHOẢN MỚI
            </span>
            <h1 style={{
              fontFamily: 'var(--ss-font-display)',
              fontSize: '30px',
              color: 'var(--ss-ink)',
              margin: '8px 0 8px',
              lineHeight: 1.2
            }}>
              Gia nhập StudyShelf
            </h1>
            <p style={{ color: 'var(--ss-muted)', fontSize: '14px', marginBottom: '22px' }}>
              Bắt đầu hành trình nâng cao trình độ tiếng Anh cùng tủ sách chuyên sâu.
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
                  marginBottom: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span>⚠️</span>
                <span>{errorMessage}</span>
              </div>
            )}

            <div style={{ display: 'grid', gap: '14px' }}>
              {/* Họ và Tên (2 cột) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="ss-field">
                  <label htmlFor="signup-lname" style={{ fontWeight: 600, fontSize: '13px', color: 'var(--ss-ink)' }}>
                    Họ đệm
                  </label>
                  <div style={{ position: 'relative' }}>
                    <IdcardOutlined style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ss-muted)' }} />
                    <input
                      id="signup-lname"
                      type="text"
                      value={lName}
                      onChange={(e) => setLName(e.target.value)}
                      placeholder="Nguyễn"
                      required
                      style={{
                        width: '100%',
                        padding: '10px 12px 10px 34px',
                        fontSize: '14px',
                        border: '1.5px solid #cad4c6',
                        borderRadius: '8px'
                      }}
                    />
                  </div>
                </div>

                <div className="ss-field">
                  <label htmlFor="signup-fname" style={{ fontWeight: 600, fontSize: '13px', color: 'var(--ss-ink)' }}>
                    Tên
                  </label>
                  <input
                    id="signup-fname"
                    type="text"
                    value={fName}
                    onChange={(e) => setFName(e.target.value)}
                    placeholder="Văn A"
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      fontSize: '14px',
                      border: '1.5px solid #cad4c6',
                      borderRadius: '8px'
                    }}
                  />
                </div>
              </div>

              {/* Username */}
              <div className="ss-field">
                <label htmlFor="signup-username" style={{ fontWeight: 600, fontSize: '13px', color: 'var(--ss-ink)' }}>
                  Tên đăng nhập
                </label>
                <div style={{ position: 'relative' }}>
                  <UserOutlined style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ss-muted)' }} />
                  <input
                    id="signup-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="nguyenvana123"
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 34px',
                      fontSize: '14px',
                      border: '1.5px solid #cad4c6',
                      borderRadius: '8px'
                    }}
                  />
                </div>
              </div>

              {/* Email */}
              <div className="ss-field">
                <label htmlFor="signup-email" style={{ fontWeight: 600, fontSize: '13px', color: 'var(--ss-ink)' }}>
                  Địa chỉ Gmail / Email
                </label>
                <div style={{ position: 'relative' }}>
                  <MailOutlined style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ss-muted)' }} />
                  <input
                    id="signup-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vana@gmail.com"
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 34px',
                      fontSize: '14px',
                      border: '1.5px solid #cad4c6',
                      borderRadius: '8px'
                    }}
                  />
                </div>
              </div>

              {/* Mật khẩu và Xác nhận mật khẩu (2 cột) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="ss-field">
                  <label htmlFor="signup-password" style={{ fontWeight: 600, fontSize: '13px', color: 'var(--ss-ink)' }}>
                    Mật khẩu
                  </label>
                  <div style={{ position: 'relative' }}>
                    <LockOutlined style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ss-muted)' }} />
                    <input
                      id="signup-password"
                      type={isShowPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="≥ 6 ký tự"
                      required
                      style={{
                        width: '100%',
                        padding: '10px 32px 10px 34px',
                        fontSize: '14px',
                        border: '1.5px solid #cad4c6',
                        borderRadius: '8px'
                      }}
                    />
                    <span
                      onClick={() => setIsShowPassword(!isShowPassword)}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        cursor: 'pointer',
                        color: 'var(--ss-muted)',
                        fontSize: '13px'
                      }}
                    >
                      {isShowPassword ? <EyeFilled /> : <EyeInvisibleFilled />}
                    </span>
                  </div>
                </div>

                <div className="ss-field">
                  <label htmlFor="signup-confirmpass" style={{ fontWeight: 600, fontSize: '13px', color: 'var(--ss-ink)' }}>
                    Xác nhận MK
                  </label>
                  <div style={{ position: 'relative' }}>
                    <LockOutlined style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ss-muted)' }} />
                    <input
                      id="signup-confirmpass"
                      type={isShowConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Nhập lại MK"
                      required
                      style={{
                        width: '100%',
                        padding: '10px 32px 10px 34px',
                        fontSize: '14px',
                        border: '1.5px solid #cad4c6',
                        borderRadius: '8px'
                      }}
                    />
                    <span
                      onClick={() => setIsShowConfirmPassword(!isShowConfirmPassword)}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        cursor: 'pointer',
                        color: 'var(--ss-muted)',
                        fontSize: '13px'
                      }}
                    >
                      {isShowConfirmPassword ? <EyeFilled /> : <EyeInvisibleFilled />}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignUp}
                disabled={!username || !fName || !lName || !email || !password || !confirmPassword || isSubmitting}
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
                  marginTop: '10px',
                  boxShadow: '0 4px 14px rgba(24, 60, 49, 0.25)'
                }}
              >
                {isSubmitting ? 'Đang tạo tài khoản...' : 'Đăng ký tài khoản'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '13px', color: 'var(--ss-muted)' }}>
                Đã có tài khoản?{' '}
                <Link to="/sign-in" style={{ color: 'var(--ss-ink)', fontWeight: 700, textDecoration: 'underline' }}>
                  Đăng nhập ngay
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
                Quyền lợi thành viên StudyShelf
              </h2>
              <p style={{ color: '#d3e2d6', fontSize: '13px', lineHeight: 1.6, marginBottom: '28px' }}>
                Đăng ký để nhận các ưu đãi đọc sách, cá nhân hóa danh mục theo mục tiêu học và hỗ trợ học thuật trực tuyến.
              </p>

              <div style={{ display: 'grid', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#eef6f0' }}>
                  <CheckCircleFilled style={{ color: '#c8a265' }} />
                  <span>Lưu trữ lịch sử khảo sát & lộ trình cá nhân</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#eef6f0' }}>
                  <CheckCircleFilled style={{ color: '#c8a265' }} />
                  <span>Mua sách theo combo tiết kiệm đến 20%</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#eef6f0' }}>
                  <CheckCircleFilled style={{ color: '#c8a265' }} />
                  <span>Bảo vệ quyền truy cập & Khôi phục Gmail 2 lớp</span>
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
              StudyShelf English Bookstore • Tôn trọng và bảo vệ dữ liệu cá nhân
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SignUpPage;
