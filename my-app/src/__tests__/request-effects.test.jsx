import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Routes, Route, useNavigate } from 'react-router-dom';
import axios from 'axios';
import userReducer, { updateUser } from '../redux/slide/userSlide';
import AdminOrder from '../hooks/components/AdminOrder/AdminOrder';
import AdminShipping from '../hooks/components/AdminShipping/AdminShipping';
import AdminUser from '../hooks/components/AdminUser/AdminUser';
import MyOrderPage from '../pages/MyOrderPage/MyOrderPage';
import OrderDetailPage from '../pages/OrderDetailPage/OrderDetailPage';
import OrderPage from '../pages/OrderPage/OrderPage';

jest.setTimeout(30000);

jest.mock('axios', () => {
  const mAxios = {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    isCancel: jest.fn(() => false),
    create: jest.fn(() => mAxios),
    interceptors: {
      request: { use: jest.fn(), eject: jest.fn() },
      response: { use: jest.fn(), eject: jest.fn() },
    },
  };
  return mAxios;
});
jest.mock('../Services/sessionApi', () => ({fetchSessionProfile:jest.fn()}));
// Keep real page/effect/Redux/router behavior; replace visual widgets only.
jest.mock('antd', () => {
  const React=require('react');
  const Box=({children}) => <div>{children}</div>;
  const form={setFieldsValue:jest.fn(),resetFields:jest.fn()};
  const Form=Object.assign(Box,{useForm:()=>[form],Item:Box});
  const Input=Object.assign(()=>null,{Password:()=>null,TextArea:()=>null});
  const Select=Object.assign(Box,{Option:Box});
  const Radio=Object.assign(Box,{Group:Box});
  const List=Object.assign(({dataSource})=><div>{JSON.stringify(dataSource)}</div>,{Item:Box});
  const Typography=Object.assign(Box,{Paragraph:Box,Title:Box,Text:Box});
  return {Form,Input,Select,Radio,List,Typography,Alert:Box,Table:({dataSource})=><div>{JSON.stringify(dataSource)}</div>,
    Button:Box,Space:Box,Tag:Box,Modal:()=>null,Descriptions:Object.assign(Box,{Item:Box}),
    Popconfirm:Box,Card:Box,Row:Box,Col:Box,Spin:Box,Steps:Box,Empty:Box,Divider:Box,
    message:{error:jest.fn(),success:jest.fn()}};
});
const cases=[['admin users',AdminUser,1]];
let requests;
beforeEach(()=>{
  jest.clearAllMocks(); requests=[];
  axios.get.mockImplementation((url,config)=>new Promise(resolve=>requests.push({url,config,resolve})));
});
function SwitchRoute(){const navigate=useNavigate();return <button onClick={()=>navigate('/test/ORD002')}>Other order</button>;}
function setup(Page){
  const initial=userReducer(undefined,{type:'init'});
  const store=configureStore({reducer:{user:userReducer},preloadedState:{user:{...initial,id:'USR001',access_token:'token-a',sessionStatus:'authenticated'}}});
  render(<Provider store={store}><MemoryRouter initialEntries={['/test/ORD001']} future={{v7_startTransition:true,v7_relativeSplatPath:true}}>
    <SwitchRoute /><Routes><Route path="/test/:id" element={<Page />} /><Route path="/sign-in" element={<div>Sign in</div>} /></Routes>
  </MemoryRouter></Provider>);
  return store;
}
function result(request,marker){
  if(request.url.endsWith('/coupons'))return {data:{coupons:[]}};
  if(request.url.includes('/order/'))return {data:{order:{Order_ID:marker,Status:'pending'},items:[]}};
  return {data:[{Order_ID:marker,User_ID:marker,Shipping_ID:marker,Title:marker,Item_Price:10000,Quantity:1}]};
}
test.each(cases)('%s loads once and unrelated user edits do not refetch',async(_label,Page,count)=>{
  const store=setup(Page); expect(requests).toHaveLength(count);
  await act(async()=>requests.slice().forEach(request=>request.resolve(result(request,'Current row'))));
  expect(requests).toHaveLength(count);
  await act(async()=>store.dispatch(updateUser({name:'Changed display name',email:'new@example.test'})));
  expect(requests).toHaveLength(count);
});
test.each(cases)('%s aborts the previous session and ignores its late response',async(_label,Page,count)=>{
  const store=setup(Page),old=requests.slice();
  await act(async()=>store.dispatch(updateUser({id:'USR002',access_token:'token-b'})));
  expect(requests).toHaveLength(2*count);
  old.forEach(request=>expect(request.config.signal.aborted).toBe(true));
  await act(async()=>requests.slice(count).forEach(request=>request.resolve(result(request,'New account row'))));
  await act(async()=>old.forEach(request=>request.resolve(result(request,'Old account row'))));
  expect(document.body.textContent).not.toContain('Old account row');
  expect(document.body.textContent).toContain('New account row');
});
