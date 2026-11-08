import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import userReducer, { clearSession, updateUser } from '../../redux/slide/userSlide';
import LearningProfileForm from './LearningProfileForm';
import AdminLearningMetadata from '../../hooks/components/AdminLearningMetadata/AdminLearningMetadata';
import * as api from '../../Services/LearningProfileService';
import * as metadata from '../../Services/LearningMetadataService';
import { listBooks, listAdminBooks } from '../../Services/ProductService';
import { safeReturnPath } from '../../Services/safeReturnPath';
import { readLearningDraft, writeLearningDraft } from '../../Services/learningDrafts';

jest.mock('../../Services/LearningProfileService');
jest.mock('../../Services/LearningMetadataService');
jest.mock('../../Services/ProductService');
jest.mock('../../Services/sessionApi', () => ({ fetchSessionProfile: jest.fn() }));

jest.setTimeout(30000);
const choices = codes => codes.map((code, index) => ({ code, label: code, rank: index + 1 }));
const taxonomy = {
  levels: choices(['A1','A2','B1','B2','C1']),
  goals: [{code:'GENERAL',label:'GENERAL',isActive:true},{code:'IELTS',label:'IELTS',isActive:true}],
  skills: choices(['GRAMMAR','READING']), languages: choices(['EN','EN_VI']),
  stages: choices(['FOUNDATION','CORE','EXAM_PRACTICE']), roles: choices(['COURSEBOOK','WORKBOOK']),
  topics: [{code:'TENSES',label:'TENSES',skill:'GRAMMAR'}],
};
const profile = {goal:'GENERAL',level:'A2',skills:['GRAMMAR'],language:'EN',budgetVnd:500000,availableDays:60,dailyMinutes:30,completedBookIds:[]};
const learning = {levelMin:'A1',levelMax:'A2',goals:['GENERAL'],skills:['GRAMMAR'],topics:[],stage:'FOUNDATION',role:'COURSEBOOK',estimatedMinutes:300,language:'EN',prerequisiteBookIds:[],isRecommendable:true};
const books = [{id:'BOK001',title:'Book One'},{id:'BOK002',title:'Book Two'}];
const deferred = () => { let resolve, reject; const promise = new Promise((yes,no) => {resolve=yes; reject=no;}); return {promise,resolve,reject}; };
function Destination() { const location = useLocation(); return <div>Login return: {location.state?.from}</div>; }
function setup({ admin=false, guest=false, recommendation=false, path='/learning/profile' } = {}) {
  const base = userReducer(undefined, {type:'init'});
  const store = configureStore({reducer:{user:userReducer},preloadedState:{user:{...base,id:guest?'':'USR001',access_token:guest?'':'token-a',isAdmin:admin,sessionStatus:guest?'anonymous':'authenticated'}}});
  render(<Provider store={store}><MemoryRouter initialEntries={[path]} future={{v7_startTransition:true,v7_relativeSplatPath:true}}>
    <Routes><Route path="/sign-in" element={<Destination />} /><Route path="*" element={admin ? <AdminLearningMetadata /> : <LearningProfileForm recommendation={recommendation} />} /></Routes>
  </MemoryRouter></Provider>);
  return store;
}
beforeEach(() => {
  jest.resetAllMocks(); sessionStorage.clear(); localStorage.clear();
  api.getLearningTaxonomies.mockResolvedValue(taxonomy); api.getLearningProfile.mockResolvedValue(profile);
  api.saveLearningProfile.mockImplementation(async value => value); api.generateRecommendation.mockResolvedValue({status:'COMPLETE'});
  listBooks.mockResolvedValue(books); listAdminBooks.mockResolvedValue(books);
  metadata.getAdminTaxonomies.mockResolvedValue(taxonomy); metadata.getLearningMetadata.mockResolvedValue(learning);
  metadata.saveLearningMetadata.mockImplementation(async (_id,value) => value);
});

test('guest redirects to login with the internal survey destination', async () => {
  setup({guest:true,path:'/recommendations?goal=IELTS'});
  expect(await screen.findByText('Login return: /recommendations?goal=IELTS')).toBeInTheDocument();
  expect(api.getLearningProfile).not.toHaveBeenCalled();
});
test('profile loads, rejects invalid budget, and submits once with numeric DTO values', async () => {
  setup(); const budget = await screen.findByLabelText(/Ngân sách tiền sách/);
  fireEvent.change(budget,{target:{value:'1'}}); fireEvent.click(screen.getByRole('button',{name:'Lưu hồ sơ học tập'}));
  expect(api.saveLearningProfile).not.toHaveBeenCalled();
  fireEvent.change(budget,{target:{value:'600000'}});
  const pending = deferred(); api.saveLearningProfile.mockReturnValue(pending.promise);
  const save = screen.getByRole('button',{name:'Lưu hồ sơ học tập'}); fireEvent.click(save); fireEvent.click(save);
  expect(api.saveLearningProfile).toHaveBeenCalledTimes(1);
  expect(api.saveLearningProfile).toHaveBeenCalledWith({...profile,budgetVnd:600000});
  await act(async () => pending.resolve({...profile,budgetVnd:600000}));
  expect(await screen.findByText('Đã lưu hồ sơ học tập.')).toBeInTheDocument();
  expect(readLearningDraft('USR001')).toBeNull();
});
test('server field errors preserve inputs for correction', async () => {
  api.saveLearningProfile.mockRejectedValue({response:{status:400,data:{error:'Không hợp lệ',details:[{field:'budgetVnd',message:'Budget rejected'}]}}});
  setup(); const budget=await screen.findByLabelText(/Ngân sách tiền sách/);
  fireEvent.change(budget,{target:{value:'777777'}}); fireEvent.click(screen.getByRole('button',{name:'Lưu hồ sơ học tập'}));
  expect(await screen.findByText('Budget rejected')).toBeInTheDocument();
  expect(budget).toHaveValue(777777); expect(readLearningDraft('USR001').budgetVnd).toBe('777777');
});
test.each([404,503])('unavailable recommendation API (%s) keeps the saved form and shows pending notice', async status => {
  api.generateRecommendation.mockRejectedValue({response:{status}}); setup({recommendation:true});
  fireEvent.click(await screen.findByRole('button',{name:'Tạo đề xuất'}));
  expect(await screen.findByText(/Chức năng tạo đề xuất đang được hoàn thiện/)).toBeInTheDocument();
  expect(api.generateRecommendation).toHaveBeenCalledWith(profile);
  expect(screen.getByLabelText(/Ngân sách tiền sách/)).toHaveValue(500000);
});
test('mock recommendation success and failure are handled without a fabricated result page', async () => {
  setup({recommendation:true}); fireEvent.click(await screen.findByRole('button',{name:'Tạo đề xuất'}));
  expect(await screen.findByText('Yêu cầu tạo đề xuất đã được tiếp nhận.')).toBeInTheDocument();
  api.generateRecommendation.mockRejectedValue({response:{status:500,data:{error:'Please retry'}}});
  fireEvent.click(screen.getByRole('button',{name:'Tạo đề xuất'}));
  expect(await screen.findByRole('alert')).toHaveTextContent('Please retry');
  expect(screen.getByLabelText(/Số ngày có thể học/)).toHaveValue(60);
});
test('old profile responses cannot overwrite the next account; logout clears account drafts', async () => {
  const old = deferred(); api.getLearningProfile.mockReturnValueOnce(old.promise).mockResolvedValueOnce({...profile,budgetVnd:900000});
  const store = setup(); await waitFor(() => expect(api.getLearningProfile).toHaveBeenCalledTimes(1));
  await act(async () => store.dispatch(updateUser({id:'USR002',access_token:'token-b'})));
  expect(await screen.findByLabelText(/Ngân sách tiền sách/)).toHaveValue(900000);
  await act(async () => old.resolve({...profile,budgetVnd:123456}));
  expect(screen.getByLabelText(/Ngân sách tiền sách/)).toHaveValue(900000);
  fireEvent.change(screen.getByLabelText(/Ngân sách tiền sách/),{target:{value:'888888'}});
  expect(readLearningDraft('USR002').budgetVnd).toBe('888888');
  await act(async () => store.dispatch(clearSession()));
  expect(await screen.findByText(/Login return:/)).toBeInTheDocument();
  expect(readLearningDraft('USR002')).toBeNull();
});
test('profile save finishing after logout cannot resume generation', async () => {
  const pending=deferred(); api.saveLearningProfile.mockReturnValue(pending.promise);
  const store=setup({recommendation:true}); fireEvent.click(await screen.findByRole('button',{name:'Tạo đề xuất'}));
  await act(async () => store.dispatch(clearSession()));
  await act(async () => pending.resolve(profile));
  expect(api.generateRecommendation).not.toHaveBeenCalled();
});
test('load failure supports retry and a draft belongs only to its owner', async () => {
  writeLearningDraft('USR002',{...profile,budgetVnd:111111});
  api.getLearningProfile.mockRejectedValueOnce(new Error('offline'));
  setup(); fireEvent.click(await screen.findByRole('button',{name:/Thử lại/}));
  expect(await screen.findByLabelText(/Ngân sách tiền sách/)).toHaveValue(500000);
});
test('normal users cannot read admin metadata APIs', () => {
  const base=userReducer(undefined,{type:'init'});
  const store=configureStore({reducer:{user:userReducer},preloadedState:{user:{...base,access_token:'user-token',isAdmin:false,sessionStatus:'authenticated'}}});
  render(<Provider store={store}><MemoryRouter future={{v7_startTransition:true,v7_relativeSplatPath:true}}><AdminLearningMetadata /></MemoryRouter></Provider>);
  expect(screen.getByRole('alert')).toHaveTextContent('không có quyền');
  expect(metadata.getAdminTaxonomies).not.toHaveBeenCalled();
});
test('admin full metadata replacement has no commerce inputs and displays cycle validation', async () => {
  metadata.saveLearningMetadata.mockRejectedValue({response:{status:400,data:{error:'Cycle rejected',details:[{field:'prerequisiteBookIds',message:'Prerequisite cycle'}]}}});
  setup({admin:true}); const minutes=await screen.findByLabelText(/Thời lượng ước tính/);
  expect(screen.queryByLabelText(/Giá|Tồn kho/)).not.toBeInTheDocument();
  fireEvent.change(minutes,{target:{value:'450'}}); fireEvent.click(screen.getByLabelText('Book Two'));
  fireEvent.click(screen.getByRole('button',{name:'Lưu metadata'}));
  expect(await screen.findByText('Prerequisite cycle')).toBeInTheDocument(); expect(minutes).toHaveValue(450);
  expect(metadata.saveLearningMetadata).toHaveBeenCalledWith('BOK001',{...learning,estimatedMinutes:450,prerequisiteBookIds:['BOK002']});
});
test('changing books ignores a late metadata response from the previous book', async () => {
  const old=deferred(); metadata.getLearningMetadata.mockReturnValueOnce(old.promise).mockResolvedValueOnce({...learning,estimatedMinutes:999});
  setup({admin:true}); fireEvent.change(await screen.findByLabelText(/Chọn sách để nhập metadata/),{target:{value:'BOK002'}});
  expect(await screen.findByLabelText(/Thời lượng ước tính/)).toHaveValue(999);
  await act(async () => old.resolve({...learning,estimatedMinutes:111}));
  expect(screen.getByLabelText(/Thời lượng ước tính/)).toHaveValue(999);
});
test('switching books while saving cannot overwrite the next book', async () => {
  const pending=deferred(); metadata.saveLearningMetadata.mockReturnValue(pending.promise);
  metadata.getLearningMetadata.mockResolvedValueOnce(learning).mockResolvedValueOnce({...learning,estimatedMinutes:999});
  setup({admin:true}); fireEvent.click(await screen.findByRole('button',{name:'Lưu metadata'}));
  fireEvent.change(screen.getByLabelText(/Chọn sách để nhập metadata/),{target:{value:'BOK002'}});
  expect(await screen.findByLabelText(/Thời lượng ước tính/)).toHaveValue(999);
  await act(async () => pending.resolve({...learning,estimatedMinutes:111}));
  expect(screen.getByLabelText(/Thời lượng ước tính/)).toHaveValue(999);
  expect(screen.queryByText('Đã lưu metadata học tập.')).not.toBeInTheDocument();
});
test('new metadata requires goals/skills and checks topic/skill correspondence', async () => {
  metadata.getLearningMetadata.mockResolvedValue(null); setup({admin:true});
  fireEvent.click(await screen.findByRole('button',{name:'Lưu metadata'}));
  expect(metadata.saveLearningMetadata).not.toHaveBeenCalled();
  expect(screen.getByText('Chọn ít nhất một mục tiêu.')).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText('GENERAL')); fireEvent.click(screen.getByLabelText('READING')); fireEvent.click(screen.getByLabelText('TENSES'));
  fireEvent.click(screen.getByRole('button',{name:'Lưu metadata'}));
  expect(screen.getByText('Kỹ năng của chủ đề phải được chọn.')).toBeInTheDocument();
  expect(metadata.saveLearningMetadata).not.toHaveBeenCalled();
});
test.each(['https://evil.test','//evil.test','/\\evil.test','/sign-in?again=1','/sign-up','/\nwrong','/SIGN-IN','/old/../sign-in','/old/..//evil.test'])('unsafe login return %s uses home', value => expect(safeReturnPath(value)).toBe('/'));
test('internal login return preserves path/query', () => expect(safeReturnPath('/learning/profile?edit=1')).toBe('/learning/profile?edit=1'));
