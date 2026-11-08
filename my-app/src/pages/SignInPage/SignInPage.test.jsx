import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import httpClient from '../../Services/httpClient';
import SignInPage from './SignInPage';
import { UserProvider } from '../../context/AuthContext';
import userReducer from '../../redux/slide/userSlide';
import { fetchSessionProfile } from '../../Services/sessionApi';

jest.mock('../../Services/httpClient', () => ({
  __esModule: true,
  default: { post: jest.fn() },
}));
jest.mock('../../Services/sessionApi', () => ({ fetchSessionProfile: jest.fn() }));
jest.mock('../../hooks/components/InputForm/InputForm', () => ({ onChange, ...props }) =>
  <input {...props} onChange={(event) => onChange(event.target.value)} />);
jest.mock('../../hooks/components/ButtonComponent/ButtonComponent', () => ({ disabled, onClick, textButton }) =>
  <button disabled={disabled} onClick={onClick}>{textButton}</button>);
jest.mock('antd', () => ({ Image: () => null }));

const token = () => `e30.${btoa(JSON.stringify({ exp: Math.floor(Date.now()/1000)+3600 }))}.sig`;
const setup = () => {
  const store = configureStore({ reducer: { user: userReducer } });
  render(<Provider store={store}><UserProvider>
    <MemoryRouter initialEntries={['/sign-in']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/" element={<div>Signed in home</div>} />
      </Routes>
    </MemoryRouter>
  </UserProvider></Provider>);
  fireEvent.change(screen.getByPlaceholderText('Username'), { target: { value: 'hanh_h' } });
  fireEvent.change(screen.getByPlaceholderText('password'), { target: { value: 'demo-password' } });
  return store;
};
beforeEach(() => { localStorage.clear(); jest.resetAllMocks(); });

test('waits for profile before navigation and performs one shared profile request', async () => {
  let resolve;
  httpClient.post.mockResolvedValue({ data: { token: token(), isAdmin: true } });
  fetchSessionProfile.mockReturnValue(new Promise((yes) => { resolve = yes; }));
  const store = setup();
  fireEvent.click(screen.getByText('Đăng nhập'));
  expect(httpClient.post).toHaveBeenCalledWith('/login', {
    username: 'hanh_h',
    password: 'demo-password',
  });
  await waitFor(() => expect(fetchSessionProfile).toHaveBeenCalledTimes(1));
  expect(screen.queryByText('Signed in home')).not.toBeInTheDocument();
  await act(async () => resolve({ User_ID: 'USR006', isAdmin: false }));
  expect(await screen.findByText('Signed in home')).toBeInTheDocument();
  expect(store.getState().user).toMatchObject({ id: 'USR006', isAdmin: false });
});

test('missing token never navigates or fetches profile', async () => {
  const alert = jest.spyOn(window, 'alert').mockImplementation(() => {});
  httpClient.post.mockResolvedValue({ data: {} });
  setup();
  fireEvent.click(screen.getByText('Đăng nhập'));
  await waitFor(() => expect(alert).toHaveBeenCalled());
  expect(screen.queryByText('Signed in home')).not.toBeInTheDocument();
  expect(fetchSessionProfile).not.toHaveBeenCalled();
  alert.mockRestore();
});
