import React, { useEffect } from 'react'
import { 
  WrapperHeader, WrapperContentProfile, WrapperLabel, WrapperInput,

} from './style';
import InputForm from '../../hooks/components/InputForm/InputForm';
import ButtonComponent from '../../hooks/components/ButtonComponent/ButtonComponent';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { updateUser } from '../../redux/slide/userSlide';
import { useDispatch } from 'react-redux';
import axios from 'axios'
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
  // State
  const user = useSelector((state) => state.user);
  const [email, setEmail] = useState('');
  const [fname, setFirstName] = useState('');
  const [lname, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const dispatch = useDispatch();

  // Handlers
  useEffect(() => {
    if (user) {
      setEmail(user.email || '');
      setFirstName(user.first_name || '');
      setLastName(user.last_name || '');
      setAddress(user.address || '');
      setCity(user.city || '');
      setCountry(user.country || '');
      setPassword(user.password || '');
    }
  }, [user]); // <--- Quan trọng!!!

  const navigate = useNavigate();
  const handlePhone = () => {
    navigate('/phones');
  }

  const handleOnchangeEmail = (value) => {
    // Xử lý thay đổi email
    setEmail(value);
  }
  const handleOnchangeFName = (value) => {
    // Xử lý thay đổi name
    setFirstName(value);
  }
  const handleOnchangeLName = (value) => {
    // Xử lý thay đổi name
    setLastName(value);
  }

  const handleOnchangePassword = (value) => {
    // Xử lý thay đổi phone
    setPassword(value);
  }
  const handleOnchangeAddress = (value) => {
    // Xử lý thay đổi address
    setAddress(value);
  }
  const handleOnchangeCity = (value) => {
    // Xử lý thay đổi city
    setCity(value);
  }
  const handleOnchangeCountry = (value) => {
    // Xử lý thay đổi country
    setCountry(value);
  }
  
  const handleUpdate = async () => {
    try {
        // 1. Gọi API Cập nhật
        const res = await axios.put(`${process.env.REACT_APP_API_URL}/profile`, {
            email: email,
            firstName: fname,
            lastName: lname,
            street: address,
            city: city,
            country: country,
            password: password,
        }, {
            headers: {
                Authorization: `Bearer ${user.access_token}` // Lấy token từ Redux
            }
        });

        // 2. Nếu thành công, cập nhật lại Redux Store để giao diện tự đổi
        dispatch(updateUser({
            ...user, // Giữ lại thông tin cũ (id, email, token...)
            email: email,
            First_name: fname,
            Last_name: lname,
            Address: address,
            City: city,
            Country: country,
            fullname: `${fname} ${lname}`
        }));
        console.log('Cập nhật người dùng:', res.data);
        alert("Cập nhật thành công!");

    } catch (error) {
        console.error('Lỗi cập nhật:', error);
        alert("Cập nhật thất bại!");
    }
  }
  
  return (
    <div style={{ width: '1270px', margin: '0 auto', height: '500px'  }}>
      <WrapperHeader>Thông tin người dùng</WrapperHeader>    
      <WrapperContentProfile>
        <WrapperInput>
          <WrapperLabel htmlFor='email'>Email</WrapperLabel>
          <InputForm style={{ width: '350px' }} id='email' value={email} onChange={handleOnchangeEmail}/>
          <ButtonComponent
            onClick={handleUpdate}
            size={40}
            styleButton={{
              height: '30px',
              width: 'fit-content',
              borderRadius: '4px',
              padding: '2px 6px 6px',
            }}
            textButton={'Cập nhật'}
            styleTextButton={{ color: 'rgb(26, 148, 255)', fontSize: '15px', fontWeight: '700'}}
          ></ButtonComponent>
        </WrapperInput>
        <WrapperInput>
          <WrapperLabel htmlFor='password'>Password</WrapperLabel>
          <InputForm style={{ width: '350px' }} id='password' value={password} onChange={handleOnchangePassword}/>
          <ButtonComponent
            onClick={handleUpdate}
            size={40}
            styleButton={{
              height: '30px',
              width: 'fit-content',
              borderRadius: '4px',
              padding: '2px 6px 6px',
            }}
            textButton={'Cập nhật'}
            styleTextButton={{ color: 'rgb(26, 148, 255)', fontSize: '15px', fontWeight: '700'}}
          ></ButtonComponent>
        </WrapperInput>
        <WrapperInput>
          <WrapperLabel htmlFor='fname'>First name</WrapperLabel>
          <InputForm style={{ width: '350px' }} id='fname' value={fname} onChange={handleOnchangeFName}/>
          <ButtonComponent
            onClick={handleUpdate}
            size={40}
            styleButton={{
              height: '30px',
              width: 'fit-content',
              borderRadius: '4px',
              padding: '2px 6px 6px',
            }}
            textButton={'Cập nhật'}
            styleTextButton={{ color: 'rgb(26, 148, 255)', fontSize: '15px', fontWeight: '700'}}
          ></ButtonComponent>
        </WrapperInput>
        <WrapperInput>
          <WrapperLabel htmlFor='lname'>Last Name</WrapperLabel>
          <InputForm style={{ width: '350px' }} id='lname' value={lname} onChange={handleOnchangeLName}/>
          <ButtonComponent
            onClick={handleUpdate}
            size={40}
            styleButton={{
              height: '30px',
              width: 'fit-content',
              borderRadius: '4px',
              padding: '2px 6px 6px',
            }}
            textButton={'Cập nhật'}
            styleTextButton={{ color: 'rgb(26, 148, 255)', fontSize: '15px', fontWeight: '700'}}
          ></ButtonComponent>
        </WrapperInput>
        <WrapperInput>
          <WrapperLabel htmlFor='phone'>Phone</WrapperLabel>
          <ButtonComponent
            onClick={handlePhone}
            size={40}
            styleButton={{
              height: '30px',
              width: 'fit-content',
              borderRadius: '4px',
              padding: '2px 6px 6px',
            }}
            textButton={'Xem và cập nhật danh sách số điện thoại'}
            styleTextButton={{ color: 'rgb(26, 148, 255)', fontSize: '15px', fontWeight: '700'}}
          ></ButtonComponent>
        </WrapperInput>
        <WrapperInput>
          <WrapperLabel htmlFor='address'>Address</WrapperLabel>
          <InputForm style={{ width: '350px' }} id='address' value={address} onChange={handleOnchangeAddress}/>
          <ButtonComponent
            onClick={handleUpdate}
            size={40}
            styleButton={{
              height: '30px',
              width: 'fit-content',
              borderRadius: '4px',
              padding: '2px 6px 6px',
            }}
            textButton={'Cập nhật'}
            styleTextButton={{ color: 'rgb(26, 148, 255)', fontSize: '15px', fontWeight: '700'}}
          ></ButtonComponent>
        </WrapperInput>
        <WrapperInput>
          <WrapperLabel htmlFor='city'>City</WrapperLabel>
          <InputForm style={{ width: '350px' }} id='city' value={city} onChange={handleOnchangeCity}/>
          <ButtonComponent
            onClick={handleUpdate}
            size={40}
            styleButton={{
              height: '30px',
              width: 'fit-content',
              borderRadius: '4px',
              padding: '2px 6px 6px',
            }}
            textButton={'Cập nhật'}
            styleTextButton={{ color: 'rgb(26, 148, 255)', fontSize: '15px', fontWeight: '700'}}
          ></ButtonComponent>
        </WrapperInput>
        <WrapperInput>
          <WrapperLabel htmlFor='country'>Country</WrapperLabel>
          <InputForm style={{ width: '350px' }} id='country' value={country} onChange={handleOnchangeCountry}/>
          <ButtonComponent
            onClick={handleUpdate}
            size={40}
            styleButton={{
              height: '30px',
              width: 'fit-content',
              borderRadius: '4px',
              padding: '2px 6px 6px',
            }}
            textButton={'Cập nhật'}
            styleTextButton={{ color: 'rgb(26, 148, 255)', fontSize: '15px', fontWeight: '700'}}
          ></ButtonComponent>
        </WrapperInput>

      </WrapperContentProfile>
    </div>
  );
}


export default ProfilePage
