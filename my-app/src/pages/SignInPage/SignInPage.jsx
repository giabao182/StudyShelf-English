import React from 'react'
import { WrapperContainerLeft, WrapperContainerRight, WrapperTextLight } from './style'
import InputForm from '../../hooks/components/InputForm/InputForm'
import ButtonComponent from '../../hooks/components/ButtonComponent/ButtonComponent'
import imagelogo from '../../../src/assets/images/Sign/SignIn.png'
import { Image } from 'antd'
import { EyeFilled, EyeInvisibleFilled } from '@ant-design/icons';
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { jwtDecode } from 'jwt-decode' 
import { useDispatch } from 'react-redux'
import { updateUser } from '../../redux/slide/userSlide'

const SignInPage = () => {
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [Password, setPassword] = useState('');
  const dispatch = useDispatch();
  const handleOnchangeUsername = (value) => {
    setUsername(value);
  }

  const handleOnchangePassword = (value) => {
    setPassword(value);
  }

  const navigate = useNavigate();
  const handleNavigateSignUp = () => {
    navigate('/sign-up')
  }

  const handleNavigateForgot =() => {
    navigate('/forgot-password')
  }
  
  const handleSignIn = async () => {
    try {
      // Gọi API đăng nhập
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/login`, {
        username: username,
        password: Password
      });

      // Nếu thành công
      console.log('Login success:', res.data);
      // 1. Lưu Token vào bộ nhớ trình duyệt
      localStorage.setItem('access_token', res.data.token);
      
      
      if (res.data.token) {
            const decoded = jwtDecode(res.data.token); 
            console.log('decoded', decoded.id);
            // Cần await ở đây để chờ tải dữ liệu User Profile xong
            if (decoded.id) {
                await handleGetDetailUser(decoded.id, res.data.token, res.data.isAdmin); // <--- SỬA THÊM 'await' VÀO ĐÂY
            }
      }

      // 2. Chuyển hướng về trang chính
      navigate('/');
      
    } catch (error) {
      console.error('Login failed:', error);
      alert("Đăng nhập thất bại! Vui lòng kiểm tra lại thông tin.");
    }
  }

  const handleGetDetailUser = async (id, token, isAdmin) => {
    const res = await axios.get(`${process.env.REACT_APP_API_URL}/profile`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    console.log('hihi' ,id, token, isAdmin);
    dispatch(updateUser({...res.data, id: id, access_token: token, isAdmin: isAdmin}));
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', 
      justifyContent: 'center', background: '#ccc', 
      height: '100vh'
    }}>
      <div style={{display: 'flex', width: '800px', height: '445px', borderRadius: '6px', background: '#fff'}}>
        <WrapperContainerLeft>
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
                disabled = {!username || !Password }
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