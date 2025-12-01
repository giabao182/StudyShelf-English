import { Menu } from 'antd';
import React, { useState } from 'react';
import { getItem } from '../../ultils';
import {
  AppstoreOutlined,
  MailOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import HeaderComponent from '../../hooks/components/HeaderComponents/HeaderComponent';
import AdminUser from '../../hooks/components/AdminUser/AdminUser';
import AdminProduct from '../../hooks/components/AdminProduct/AdminProduct';
import AdminSettings from '../../hooks/components/AdminSettings/AdminSettings.jsx';
import AdminOrder from '../../hooks/components/AdminOrder/AdminOrder.jsx';
import AdminShipping from '../../hooks/components/AdminShipping/AdminShipping.jsx';

const AdminPage = () => {
  const [selectedKey, setSelectedKey] = useState('');

  const items = [
    getItem('Người dùng', 'user', <MailOutlined />), 
    getItem('Sản phẩm', 'product', <AppstoreOutlined />),
    getItem('Đơn đặt hàng', 'oders', <AppstoreOutlined />),
    getItem('Giao vận', 'shipping', <AppstoreOutlined />),

    getItem('Settings', 'settings', <SettingOutlined />),
  ];

  const renderPage = (key) => {
    switch (key) {
      case 'user':
        return (
          <AdminUser />
        )
      case 'product':
        return (
          <AdminProduct />
        )
      case 'settings':
        return (
          <AdminSettings />
        )
      case 'oders':
        return (
          <AdminOrder />
        )
      case 'shipping':
        return (
          <AdminShipping />
        )
      default:
        return (
          <></>
        )
    }
  }
  function handleOnClick({key}) {
    setSelectedKey(key);
  }
  console.log('selectedKey', selectedKey);
  return (
    <div>
      <HeaderComponent isHiddenSearch = {true} isHiddenCart = {true}/>
      <div style={{display: 'flex', minHeight: '100vh'}}>
        <Menu
          mode="inline"
          style={{
            width: 256,
            boxShadow: '1px 1px 2px #ccc',
            minHeight: '100vh', // ✅ Chiều cao toàn màn hình
          }}
          items={items}
          onClick={handleOnClick}
        />
        <div style={{flex: 1, padding: '20px'}}>
          {renderPage(selectedKey)}
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
