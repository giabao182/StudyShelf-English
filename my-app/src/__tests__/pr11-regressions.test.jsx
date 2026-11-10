// Regression tests: real pages with transport fixtures. No HTTP/app/DB startup.
import React from 'react';
import {render,screen,fireEvent,act,waitFor} from '@testing-library/react';
import {Provider} from 'react-redux';
import {configureStore} from '@reduxjs/toolkit';
import {MemoryRouter,Routes,Route,useNavigate} from 'react-router-dom';
import userReducer, { resetUser } from '../redux/slide/userSlide';
import BundlePage from '../pages/BundlePage/BundlePage';
import OrderPage from '../pages/OrderPage/OrderPage';
import OrderDetailPage from '../pages/OrderDetailPage/OrderDetailPage';
import httpClient from '../Services/httpClient';
import * as rec from '../Services/RecommendationService';
import CartService from '../Services/CartService';
import CheckoutService from '../Services/CheckoutService';
jest.mock('../Services/RecommendationService');
jest.mock('../Services/CartService');
jest.mock('../Services/CheckoutService');
jest.mock('../Services/httpClient');
jest.mock('../Services/AnalyticsService',()=>({__esModule:true,default:{recordBundleAccepted:jest.fn()}}));
jest.mock('antd',()=>{
  const React=require('react');const Box=({children})=><div>{children}</div>;
  const form={setFieldsValue:jest.fn()};
  const Form=Object.assign(({children,onFinish})=><form onSubmit={e=>{e.preventDefault();onFinish({recipient:'Fixture',phone:'0901234567',address:'Fixture Address',paymentMethod:'COD'})}}>{children}</form>,{useForm:()=>[form],Item:Box});
  const Input=Object.assign(({value,onChange,'aria-label':label})=><input aria-label={label} value={value||''} onChange={onChange}/>,{TextArea:()=>null});
  const List=Object.assign(({dataSource,renderItem})=><div>{dataSource.map((item,i)=><React.Fragment key={i}>{renderItem(item)}</React.Fragment>)}</div>,{Item:Object.assign(Box,{Meta:({title})=><span>{title}</span>})});
  return {Form,Input,List,Button:({children,onClick,htmlType,disabled})=><button type={htmlType||'button'} onClick={onClick} disabled={disabled}>{children}</button>,
    Alert:({message,description,action})=><div>{message}{description}{action}</div>,Card:Box,Col:Box,Row:Box,Empty:({description,children})=><div>{description}{children}</div>,
    Descriptions:Object.assign(Box,{Item:Box}),Popconfirm:Box,Tag:Box,Steps:Box,
    Radio:Object.assign(Box,{Group:Box}),Select:()=>null,Space:Object.assign(Box,{Compact:Box}),Spin:()=> <div role="status">Loading order</div>,
    Typography:{Title:Box,Paragraph:Box,Text:Box},message:{error:jest.fn(),success:jest.fn()}};
});
const bundle=(id='one',title='BUNDLE ONE BOOK')=>({bundleId:id,sessionId:'session',selectionVersion:1,status:'COMPLETE',
  summary:{totalPriceVnd:100000,estimatedMinutes:60,coveragePercent:100},bookIds:['BOK001','BOK002'],
  items:[{bookId:'BOK001',title,stepNo:1,score:90,priceVnd:50000,estimatedMinutes:30,reasons:[]},
    {bookId:'BOK002',title:'Second book',stepNo:2,score:90,priceVnd:50000,estimatedMinutes:30,reasons:[]}]});
const quote=id=>({bundleId:id,items:[{bookId:'BOK001',title:id==='one'?'CHECKOUT ONE':'CHECKOUT TWO',quantity:1,unitPriceVnd:50000,lineTotalVnd:50000}],subtotalVnd:50000,discountVnd:0,shippingOption:{id:'STANDARD'},shippingFeeVnd:25000,totalVnd:75000,currency:'VND'});
const pending=()=>{let resolve;const promise=new Promise(yes=>{resolve=yes});return {promise,resolve}};
function Navigation(){const navigate=useNavigate();return <><button onClick={()=>navigate('/bundles/two')}>Other bundle</button><button onClick={()=>navigate('/orders?bundleId=two')}>Checkout two</button><button onClick={()=>navigate('/my-order/two')}>Order two</button></>}
function setup(entry='/bundles/one'){
 const state=userReducer(undefined,{type:'init'}),store=configureStore({reducer:{user:userReducer},preloadedState:{user:{...state,id:'USR001',name:'A',access_token:'token-a',sessionStatus:'authenticated'}}});
 render(<Provider store={store}><MemoryRouter initialEntries={[entry]} future={{v7_startTransition:true,v7_relativeSplatPath:true}}><Navigation/><Routes><Route path='/bundles/:id' element={<BundlePage/>}/><Route path='/orders' element={<OrderPage/>}/><Route path='/my-order/:id' element={<OrderDetailPage/>}/><Route path='/sign-in' element={<div>Sign in</div>}/></Routes></MemoryRouter></Provider>);
 return store;
}
beforeEach(()=>{
 jest.resetAllMocks();let key=0;Object.defineProperty(window,'crypto',{configurable:true,value:{randomUUID:jest.fn(()=>`c0ffee00-0000-4000-8000-${String(++key).padStart(12,'0')}`)}});
 rec.getBundle.mockImplementation(id=>Promise.resolve(bundle(id,id==='one'?'BUNDLE ONE BOOK':'BUNDLE TWO BOOK')));
 CartService.getCart.mockResolvedValue({items:[{bookId:'BOK099',title:'UNRELATED CART BOOK',quantity:1,unitPriceVnd:70000,lineTotalVnd:70000}],subtotalVnd:70000});
 CheckoutService.getShippingOptions.mockResolvedValue([{id:'STANDARD',label:'Standard',feeVnd:25000}]);
 CheckoutService.getQuote.mockImplementation(({bundleId})=>Promise.resolve(quote(bundleId)));
});
test('fixed: buy now uses real direct checkout with selected bundle and no cart write',async()=>{
 setup();await screen.findByText('BUNDLE ONE BOOK');fireEvent.click(screen.getByRole('button',{name:'Mua ngay'}));await screen.findByText('CHECKOUT ONE');
 expect(CheckoutService.getQuote).toHaveBeenCalledWith(expect.objectContaining({bundleId:'one'}));expect(CartService.addBundleToCart).not.toHaveBeenCalled();expect(screen.queryByText('UNRELATED CART BOOK')).not.toBeInTheDocument();
});
test('fixed: aborted mutation does not keep the next bundle busy',async()=>{
 const late=pending();rec.updateBundle.mockReturnValue(late.promise);setup();await screen.findByText('BUNDLE ONE BOOK');fireEvent.click(screen.getAllByRole('button',{name:/Xóa sách này/})[0]);await waitFor(()=>expect(rec.updateBundle).toHaveBeenCalled());fireEvent.click(screen.getByRole('button',{name:'Other bundle'}));await screen.findByText('BUNDLE TWO BOOK');expect(screen.getByRole('button',{name:'Mua ngay'})).toBeEnabled();await act(async()=>late.resolve(bundle('one','OLD RESPONSE')));expect(screen.queryByText('OLD RESPONSE')).not.toBeInTheDocument();
});
test('fixed: late add-to-cart response cannot affect another bundle',async()=>{
 const late=pending();CartService.addBundleToCart.mockReturnValue(late.promise);setup();await screen.findByText('BUNDLE ONE BOOK');fireEvent.click(screen.getByRole('button',{name:/Thêm toàn bộ combo vào giỏ hàng/}));fireEvent.click(screen.getByRole('button',{name:'Other bundle'}));await screen.findByText('BUNDLE TWO BOOK');await act(async()=>late.resolve({message:'STALE CART NOTICE'}));expect(screen.queryByText('STALE CART NOTICE')).not.toBeInTheDocument();expect(screen.getByText('BUNDLE TWO BOOK')).toBeInTheDocument();
});
test('fixed: uncertain cart retry keeps the key, completed action rotates it',async()=>{
 CartService.addBundleToCart.mockRejectedValueOnce(new Error('lost response')).mockResolvedValue({message:'CART SUCCESS'});setup();await screen.findByText('BUNDLE ONE BOOK');const click=()=>fireEvent.click(screen.getByRole('button',{name:/Thêm toàn bộ combo vào giỏ hàng/}));click();await screen.findByText('Không thể thêm combo vào giỏ hàng. Vui lòng thử lại sau.');click();await screen.findByText('CART SUCCESS');const first=CartService.addBundleToCart.mock.calls[0][0].requestId;expect(CartService.addBundleToCart.mock.calls[1][0].requestId).toBe(first);click();await waitFor(()=>expect(CartService.addBundleToCart).toHaveBeenCalledTimes(3));expect(CartService.addBundleToCart.mock.calls[2][0].requestId).not.toBe(first);
});
test('new: checkout action key must change when changing the target after an uncertain response',async()=>{
 CheckoutService.createCheckout.mockRejectedValue(new Error('response lost after commit'));setup('/orders?bundleId=one');await screen.findByText('CHECKOUT ONE');fireEvent.click(screen.getByRole('button',{name:'Đặt hàng'}));await screen.findByText('Đặt hàng thất bại. Vui lòng thử lại.');fireEvent.click(screen.getByRole('button',{name:'Checkout two'}));await screen.findByText('CHECKOUT TWO');fireEvent.click(screen.getByRole('button',{name:'Đặt hàng'}));await waitFor(()=>expect(CheckoutService.createCheckout).toHaveBeenCalledTimes(2));const [a,b]=CheckoutService.createCheckout.mock.calls.map(c=>c[0]);expect(a.bundleId).toBe('one');expect(b.bundleId).toBe('two');expect(b.requestId).not.toBe(a.requestId);
});
test('new: old coupon quote must not overwrite a new bundle checkout',async()=>{
 const late=pending();CheckoutService.getQuote.mockImplementation(({bundleId,couponCode})=>couponCode?late.promise:Promise.resolve(quote(bundleId)));setup('/orders?bundleId=one');await screen.findByText('CHECKOUT ONE');fireEvent.change(screen.getByRole('textbox',{name:'Mã giảm giá'}),{target:{value:'DEMO'}});fireEvent.click(screen.getByRole('button',{name:'Áp dụng'}));await waitFor(()=>expect(CheckoutService.getQuote).toHaveBeenCalledWith(expect.objectContaining({bundleId:'one',couponCode:'DEMO'})));fireEvent.click(screen.getByRole('button',{name:'Checkout two'}));await screen.findByText('CHECKOUT TWO');await act(async()=>late.resolve(quote('one')));expect(screen.getByText('CHECKOUT TWO')).toBeInTheDocument();expect(screen.queryByText('CHECKOUT ONE')).not.toBeInTheDocument();
});
test('new: an old payment action must not put another order detail into permanent loading',async()=>{
 const late=pending();CheckoutService.simulatePaymentOutcome.mockReturnValue(late.promise);httpClient.get.mockImplementation(url=>Promise.resolve({data:{order:{Order_ID:url.endsWith('two')?'two':'one',Status:'pending',Payment_Status:'pending',Selected_Payment_Method:'SIMULATED'},items:[{Book_ID:'BOK001',Title:url.endsWith('two')?'CURRENT ORDER TWO ITEM':'ORDER ONE ITEM',Quantity:1,Price:100000}]}}));
 setup('/my-order/one');await screen.findByText('ORDER ONE ITEM');fireEvent.click(screen.getByRole('button',{name:'Mô phỏng thành công'}));fireEvent.click(screen.getByRole('button',{name:'Order two'}));await screen.findByText('CURRENT ORDER TWO ITEM');await act(async()=>late.resolve({success:true}));expect(screen.queryByRole('status')).not.toBeInTheDocument();expect(screen.getByText('CURRENT ORDER TWO ITEM')).toBeInTheDocument();
});

test('checkout retries the same uncertain action with its original key', async () => {
  CheckoutService.createCheckout.mockRejectedValue(new Error('response lost after commit'));
  setup('/orders?bundleId=one');
  await screen.findByText('CHECKOUT ONE');
  fireEvent.click(screen.getByRole('button', { name: 'Đặt hàng' }));
  await screen.findByText('Đặt hàng thất bại. Vui lòng thử lại.');
  fireEvent.click(screen.getByRole('button', { name: 'Đặt hàng' }));
  await waitFor(() => expect(CheckoutService.createCheckout).toHaveBeenCalledTimes(2));
  expect(CheckoutService.createCheckout.mock.calls[1][0].requestId)
    .toBe(CheckoutService.createCheckout.mock.calls[0][0].requestId);
});

test('a checkout result after logout cannot navigate to an old order', async () => {
  const late = pending();
  CheckoutService.createCheckout.mockReturnValue(late.promise);
  const store = setup('/orders?bundleId=one');
  await screen.findByText('CHECKOUT ONE');
  fireEvent.click(screen.getByRole('button', { name: 'Đặt hàng' }));
  await act(async () => store.dispatch(resetUser()));
  await screen.findByText('Sign in');
  await act(async () => late.resolve({ orderId: 'old-order', paymentMethod: 'COD' }));
  expect(screen.getByText('Sign in')).toBeInTheDocument();
  expect(httpClient.get).not.toHaveBeenCalled();
});

test('an older coupon request cannot clear a newer successful quote', async () => {
  const late = pending();
  CheckoutService.getQuote.mockImplementation(({ bundleId, couponCode }) =>
    couponCode === 'OLD' ? late.promise : Promise.resolve(quote(bundleId)));
  setup('/orders?bundleId=one');
  await screen.findByText('CHECKOUT ONE');
  const input = screen.getByRole('textbox', { name: 'Mã giảm giá' });
  fireEvent.change(input, { target: { value: 'OLD' } });
  fireEvent.click(screen.getByRole('button', { name: 'Áp dụng' }));
  fireEvent.change(input, { target: { value: 'NEW' } });
  fireEvent.click(screen.getByRole('button', { name: 'Áp dụng' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Đặt hàng' })).toBeEnabled());
  await act(async () => late.resolve(quote('two')));
  expect(screen.getByText('CHECKOUT ONE')).toBeInTheDocument();
  expect(screen.queryByText('CHECKOUT TWO')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Đặt hàng' })).toBeEnabled();
});

test('R01: refreshing only stock preserves uncertain checkout identity on retry', async () => {
  CheckoutService.createCheckout.mockRejectedValue(new Error('response lost after commit'));
  let stock = 2;
  CheckoutService.getQuote.mockImplementation(({ bundleId }) => Promise.resolve({
    ...quote(bundleId),
    items: quote(bundleId).items.map(item => ({ ...item, stock }))
  }));
  setup('/orders?bundleId=one');
  await screen.findByText('CHECKOUT ONE');
  fireEvent.click(screen.getByRole('button', { name: 'Đặt hàng' }));
  await screen.findByText('Đặt hàng thất bại. Vui lòng thử lại.');
  stock = 1;
  fireEvent.click(screen.getByRole('button', { name: 'Cập nhật báo giá' }));
  await waitFor(() => expect(CheckoutService.getQuote).toHaveBeenCalledTimes(2));
  fireEvent.click(screen.getByRole('button', { name: 'Đặt hàng' }));
  await waitFor(() => expect(CheckoutService.createCheckout).toHaveBeenCalledTimes(2));
  expect(CheckoutService.createCheckout.mock.calls[1][0].requestId)
    .toBe(CheckoutService.createCheckout.mock.calls[0][0].requestId);
});
