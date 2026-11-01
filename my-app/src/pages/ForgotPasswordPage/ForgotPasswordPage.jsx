import React from 'react'
import { WrapperContainerLeft, WrapperContainerRight, WrapperTextLight } from './style'
import imagelogo from '../../../src/assets/images/Sign/SignIn.png'
import { Image } from 'antd'
import { useNavigate } from 'react-router-dom'

const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ccc', height: '100vh' }}>
      <div style={{ display: 'flex', width: '800px', height: '445px', borderRadius: '6px', background: '#fff' }}>
        <WrapperContainerLeft>
          <h1>Quên mật khẩu</h1>
          <p>Khôi phục mật khẩu tạm thời chưa khả dụng vì hệ thống chưa xác minh email.</p>
          <p>Vui lòng liên hệ quản trị viên để được hỗ trợ.</p>
          <p><WrapperTextLight onClick={() => navigate('/sign-in')}>Quay lại Đăng nhập</WrapperTextLight></p>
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