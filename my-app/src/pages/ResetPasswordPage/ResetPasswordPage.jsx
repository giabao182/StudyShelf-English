import React from 'react'
import { WrapperContainerLeft, WrapperContainerRight } from './style'
import imagelogo from '../../../src/assets/images/Sign/SignIn.png'
import { Image } from 'antd'
import { useNavigate } from 'react-router-dom'

const ResetPasswordPage = () => {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ccc', height: '100vh' }}>
      <div style={{ display: 'flex', width: '800px', height: '445px', borderRadius: '6px', background: '#fff' }}>
        <WrapperContainerLeft>
          <h1>Đặt lại mật khẩu</h1>
          <p>Đặt lại mật khẩu tạm thời chưa khả dụng vì hệ thống chưa xác minh email.</p>
          <p>Vui lòng liên hệ quản trị viên để được hỗ trợ.</p>
          <button type="button" onClick={() => navigate('/sign-in')}>Quay lại đăng nhập</button>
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