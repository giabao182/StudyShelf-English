import React, { useState } from 'react'
import { WrapperContainerLeft, WrapperContainerRight, WrapperTextLight } from './style'
import InputForm from '../../hooks/components/InputForm/InputForm'
import ButtonComponent from '../../hooks/components/ButtonComponent/ButtonComponent'
import imagelogo from '../../../src/assets/images/Sign/SignIn.png'
import { Image } from 'antd'
import { EyeFilled, EyeInvisibleFilled } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const SignUpPage = () => {
  // Tách thành 2 state riêng biệt
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [isShowConfirmPassword, setIsShowConfirmPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [FName, setFName] = useState('');
  const [LName, setLName] = useState('');
  const [Email, setEmail] = useState('');
  const [Password, setPassword] = useState('');
  const [ConfirmPassword, setConfirmPassword] = useState('');

  const handleOnchangeUsername = (value) => {
    setUsername(value);
  }

  const handleOnchangeFName = (value) => {
    setFName(value);
  }

  const handleOnchangeLName = (value) => {
    setLName(value);
  }

  const handleOnchangeEmail = (value) => {
    setEmail(value);
  }

  const handleOnchangePassword = (value) => {
    setPassword(value);
  }

  const handleOnchangeConfirmPassword = (value) => {
    setConfirmPassword(value);
  }

  const navigate = useNavigate();
  const handleNavigateSignIn = () => {
    navigate('/sign-in')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (username && FName && LName && Email && Password && ConfirmPassword) {
        handleSignUp();
      }
    }
  };

  const handleSignUp = async () => {
      // 1. Kiểm tra mật khẩu có khớp không
      if (Password !== ConfirmPassword) {
          alert("Mật khẩu xác nhận không khớp!");
          return; // Dừng lại, không gửi đi đâu cả
      }

      try {
          // 2. Gửi dữ liệu (Mapping tên biến cho khớp với Backend)
          const res = await axios.post(`${process.env.REACT_APP_API_URL}/register`, {
              username: username,
              password: Password,
              email: Email,
              first_name: FName, 
              last_name: LName
          });

          console.log('Đăng ký thành công:', res.data);
          alert("Đăng ký thành công! Hãy đăng nhập ngay.");
          handleNavigateSignIn(); // Chuyển hướng sang trang đăng nhập

      } catch (error) {
          console.error('Lỗi đăng ký:', error);
          alert("Đăng ký thất bại! Có thể username hoặc email đã tồn tại.");
      }
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', 
      justifyContent: 'center', background: '#ccc', 
      height: '100vh'
    }}>
      <div style={{display: 'flex', width: '800px', height: '600px', borderRadius: '6px', background: '#fff'}}>
        <WrapperContainerLeft onKeyDown={handleKeyDown}>
          <h1> Xin chào </h1>
          <p> Đăng nhập hoặc tạo tài khoản </p>
          <InputForm style={{marginBottom: '10px'}} placeholder='Username' value= {username} 
            onChange={handleOnchangeUsername}
          />
          {/* FName */}
          <InputForm style={{marginBottom: '10px'}} placeholder='First name' value= {FName}
            onChange={handleOnchangeFName}
          />
           {/* Lname */}
          <InputForm style={{marginBottom: '10px'}} placeholder='Last name' value= {LName}
            onChange={handleOnchangeLName}
          />
          {/* Email */}
          <InputForm style={{marginBottom: '10px'}} placeholder='Email' value= {Email}
            onChange={handleOnchangeEmail}
          />
          
          {/* Ô mật khẩu */}
          <div style={{ position: 'relative' }}>
            <span
              style={{
                zIndex: 10,
                position: 'absolute',
                top: '4px',
                right: '8px',
                cursor: 'pointer'
              }}
              onClick={() => setIsShowPassword(!isShowPassword)}
            >
              {isShowPassword ? <EyeFilled /> : <EyeInvisibleFilled />}
            </span>
            <InputForm 
              style={{marginBottom: '10px'}}
              placeholder="Mật khẩu" 
              type={isShowPassword ? "text" : "password"} 
              value= {Password} 
              onChange={handleOnchangePassword}
            />
          </div>

          {/* Ô xác nhận mật khẩu */}
          <div style={{ position: 'relative' }}>
            <span
              style={{
                zIndex: 10,
                position: 'absolute',
                top: '4px',
                right: '8px',
                cursor: 'pointer'
              }}
              onClick={() => setIsShowConfirmPassword(!isShowConfirmPassword)}
            >
              {isShowConfirmPassword ? <EyeFilled /> : <EyeInvisibleFilled />}
            </span>
            <InputForm 
              placeholder="Xác nhận mật khẩu" 
              type={isShowConfirmPassword ? "text" : "password"} 
              value= {ConfirmPassword} 
              onChange={handleOnchangeConfirmPassword}
            />
          </div>

          <ButtonComponent
            disabled = {!username || !FName || !LName || !Email || !Password || !ConfirmPassword}
            onClick={handleSignUp}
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
            textButton={'Đăng ký'}
            styleTextButton={{color: '#fff', fontSize: '15px', fontWeight: '700'}}
          />
          <p>Bạn đã có tài khoản? <WrapperTextLight onClick={handleNavigateSignIn}>Đăng nhập</WrapperTextLight></p>
        </WrapperContainerLeft>
        <WrapperContainerRight>
          <Image src={imagelogo} preview={false} alt='Image-Logo' height='203px' width='203px'/>
          <h4>Mua sắm tại KURO'S BOOKHUB</h4>
        </WrapperContainerRight>
      </div>
    </div>
  )
}

export default SignUpPage