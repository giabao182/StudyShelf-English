import React, { useState } from 'react'
import { WrapperContainerLeft, WrapperContainerRight } from './style'
import InputForm from '../../hooks/components/InputForm/InputForm'
import ButtonComponent from '../../hooks/components/ButtonComponent/ButtonComponent'
import imagelogo from '../../../src/assets/images/Sign/SignIn.png'
import { Image } from 'antd'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { EyeFilled, EyeInvisibleFilled } from '@ant-design/icons';

const ResetPasswordPage = () => {
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isShowPassword, setIsShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleResetPassword = async () => {
    // 1. Kiểm tra mật khẩu xác nhận
    if (newPassword !== confirmNewPassword) {
        alert("Mật khẩu xác nhận không khớp!");
        return;
    }

    try {
        // 2. Gọi API đặt lại mật khẩu
        const res = await axios.post(`${process.env.REACT_APP_API_URL}/reset-password`, {
            resetToken: resetToken,
            newPassword: newPassword
        });
        
        alert(res.data.message);
        // Thành công thì chuyển về trang đăng nhập
        navigate('/sign-in');

    } catch (error) {
        console.error('Lỗi:', error);
        alert("Đặt lại mật khẩu thất bại! Vui lòng kiểm tra lại Token.");
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ccc', height: '100vh' }}>
      <div style={{ display: 'flex', width: '800px', height: '445px', borderRadius: '6px', background: '#fff' }}>
        <WrapperContainerLeft>
          <h1>Đặt lại mật khẩu</h1>
          <p>Nhập mã Token và mật khẩu mới</p>
          
          <InputForm style={{ marginBottom: '10px' }} placeholder='Dán mã Token vào đây' value={resetToken}
            onChange={(value) => setResetToken(value)}
          />

          <div style={{ position: 'relative' }}>
            <span style={{ zIndex: 10, position: 'absolute', top: '4px', right: '8px', cursor: 'pointer' }}
              onClick={() => setIsShowPassword(!isShowPassword)}
            >
              {isShowPassword ? <EyeFilled /> : <EyeInvisibleFilled />}
            </span>
            <InputForm style={{ marginBottom: '10px' }} placeholder="Mật khẩu mới" type={isShowPassword ? "text" : "password"}
              value={newPassword} onChange={(value) => setNewPassword(value)}
            />
          </div>

          <InputForm style={{ marginBottom: '10px' }} placeholder="Xác nhận mật khẩu mới" type={isShowPassword ? "text" : "password"}
              value={confirmNewPassword} onChange={(value) => setConfirmNewPassword(value)}
          />

          <ButtonComponent
            disabled={!resetToken.length || !newPassword.length || !confirmNewPassword.length}
            onClick={handleResetPassword}
            bordered='false'
            size={40}
            styleButton={{
              backgroundColor: 'rgb(255, 57, 69)',
              border: 'none',
              borderRadius: "4px",
              height: '48px',
              width: '100%',
              margin: '26px 0 10px',
            }}
            textButton={'Đổi mật khẩu'}
            styleTextButton={{ color: '#fff', fontSize: '15px', fontWeight: '700' }}
          />
        </WrapperContainerLeft>
        
        <WrapperContainerRight>
          <Image src={imagelogo} preview={false} alt='Image-Logo' height='203px' width='203px' />
          <h4>Mua sắm tại KURO'S BOOKHUB</h4>
        </WrapperContainerRight>
      </div>
    </div>
  )
}

export default ResetPasswordPage