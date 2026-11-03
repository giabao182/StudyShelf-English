import React from 'react'
import { WrapperContainerLeft, WrapperContainerRight, WrapperTextLight } from './style'
import InputForm from '../../hooks/components/InputForm/InputForm'
import ButtonComponent from '../../hooks/components/ButtonComponent/ButtonComponent'
import imagelogo from '../../../src/assets/images/Sign/SignIn.png'
import { Image } from 'antd'
import { EyeFilled, EyeInvisibleFilled } from '@ant-design/icons';
import { useState } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { safeReturnPath } from '../../Services/safeReturnPath'
import axios from 'axios'
import { useUser } from '../../context/AuthContext'

const SignInPage = () => {
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [Password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, status } = useUser();
  const handleOnchangeUsername = (value) => {
    setUsername(value);
  }

  const handleOnchangePassword = (value) => {
    setPassword(value);
  }

  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = safeReturnPath(location.state?.from);
  const handleNavigateSignUp = () => {
    navigate('/sign-up')
  }

  const handleNavigateForgot =() => {
    navigate('/forgot-password')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (username && Password && !isSubmitting) {
        handleSignIn();
      }
    }
  };
  
  const handleSignIn = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/login`, {
        username: username,
        password: Password
      });

      await login(res.data);
      navigate(returnTo, { replace: true });
    } catch (error) {
      alert(error.response?.status === 401
        ? 'Đăng nhập thất bại! Vui lòng kiểm tra lại thông tin.'
        : error.message || 'Chưa đăng nhập được. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (status === 'authenticated') return <Navigate to={returnTo} replace />;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', 
      justifyContent: 'center', background: '#ccc', 
      height: '100vh'
    }}>
      <div style={{display: 'flex', width: '800px', height: '445px', borderRadius: '6px', background: '#fff'}}>
        <WrapperContainerLeft onKeyDown={handleKeyDown}>
          <h1> Xin chào </h1>
          <p> Đăng nhập hoặc tạo tài khoản </p>
          <InputForm style={{marginBottom: '10px'}} 
            placeholder='Username' value= {username} 
            onChange={handleOnchangeUsername}
          />
          <div style={{ position: 'relative' }}>
            <span
              style={{
                zIndex: 10,
                position: 'absolute',
                top: '4px',
                right: '8px'
              }}
              onClick={() => setIsShowPassword(!isShowPassword)}
            >
              {isShowPassword ? (
                <EyeFilled />
              ) : (
                <EyeInvisibleFilled />
              )}
            </span>
            <InputForm 
              placeholder="password" 
              type={isShowPassword ? "text" : "password"} 
              value= {Password} 
              onChange={handleOnchangePassword}
            />
          </div>
          <ButtonComponent
                disabled = {!username || !Password || isSubmitting}
                onClick={handleSignIn}
                bordered= 'false'
                size={40} 
                styleButton={{
                  backgroundColor: 'rgb(255, 57, 69)',
                  border: 'none',
                  borderRadius: "4px",   // ← bo góc bên phải
                  height: '48px',
                  width: '100%',
                  margin: '26px 0 10px',
              }}
              textButton={' Đăng nhập '}
              styleTextButton={{color: '#fff', fontSize: '15px', fontWeight: '700px'}}
            ></ButtonComponent>
            <p><WrapperTextLight onClick={handleNavigateForgot} > Quên mật khẩu? </WrapperTextLight></p>
            <p> Chưa có tài khoản? <WrapperTextLight onClick={handleNavigateSignUp}> Tạo tài khoản </WrapperTextLight></p>
        </WrapperContainerLeft>
        <WrapperContainerRight>
          <Image src={imagelogo} preview= {false} alt='Image-Logo' height = '203px' width = '203px'/>
          <h4> Mua sắm tại KURO'S BOOKHUB </h4>
        </WrapperContainerRight>
      </div>
    </div>
  )
}

export default SignInPage
