import React, { useState } from 'react'
import { WrapperContainerLeft, WrapperContainerRight, WrapperTextLight } from './style'
import InputForm from '../../hooks/components/InputForm/InputForm'
import ButtonComponent from '../../hooks/components/ButtonComponent/ButtonComponent'
import imagelogo from '../../../src/assets/images/Sign/SignIn.png'
import { Image } from 'antd'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const navigate = useNavigate();

  const handleOnchangeEmail = (value) => {
    setEmail(value);
  }

  const handleOnchangeUsername = (value) => {
    setUsername(value);
  }

  const handleNavigateSignIn = () => {
    navigate('/sign-in')
  }

  const handleForgotPassword = async () => {
    try {
        // Gọi API
        const res = await axios.post(`${process.env.REACT_APP_API_URL}/forgot-password`, {
            username: username,
            email: email
        });
        
        // NẾU THÀNH CÔNG (Code chạy đến đây nghĩa là server trả về 200):
        alert(res.data.message);
        
        // In token ra console để bạn copy test (vì chưa gửi mail thật)
        console.log('Reset Token (Copy cái này):', res.data.resetToken);
        
        // Chuyển hướng sang trang Đặt lại mật khẩu
        navigate('/reset-password'); 

    } catch (error) {
        // NẾU THẤT BẠI (Server trả về 404, 500...):
        console.error('Lỗi:', error);
        
        // Hiện thông báo lỗi từ Backend gửi lên ("Tên tài khoản hoặc Email không chính xác!")
        alert(error.response?.data?.error || "Có lỗi xảy ra!");
        
        // KHÔNG CÓ lệnh navigate ở đây -> Trang đứng yên để user nhập lại
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ccc', height: '100vh' }}>
      <div style={{ display: 'flex', width: '800px', height: '445px', borderRadius: '6px', background: '#fff' }}>
        <WrapperContainerLeft>
          <h1>Quên mật khẩu</h1>
          <p>Nhập Username và Email để khôi phục</p>
          
          <InputForm style={{ marginBottom: '10px' }} placeholder='Username' value={username}
            onChange={handleOnchangeUsername}
          />

          <InputForm style={{ marginBottom: '10px' }} placeholder='Email' value={email}
            onChange={handleOnchangeEmail}
          />

          <ButtonComponent
            disabled={!email.length || !username.length}
            onClick={handleForgotPassword}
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
            textButton={'Gửi yêu cầu'}
            styleTextButton={{ color: '#fff', fontSize: '15px', fontWeight: '700' }}
          />
          
          <p><WrapperTextLight onClick={handleNavigateSignIn}>Quay lại Đăng nhập</WrapperTextLight></p>
        </WrapperContainerLeft>
        
        <WrapperContainerRight>
          <Image src={imagelogo} preview={false} alt='Image-Logo' height='203px' width='203px' />
          <h4>Mua sắm tại KURO'S BOOKHUB</h4>
        </WrapperContainerRight>
      </div>
    </div>
  )
}

export default ForgotPasswordPage