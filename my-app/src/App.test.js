import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import App from './App';
import { UserProvider, useUser } from './context/AuthContext';
import userReducer from './redux/slide/userSlide';
import { fetchSessionProfile } from './Services/sessionApi';
import axios from 'axios';
import httpClient from './Services/httpClient';

jest.setTimeout(20000);

jest.mock('./Services/sessionApi', () => ({ fetchSessionProfile: jest.fn() }));
jest.mock('./Services/httpClient', () => ({
  __esModule: true,
  default: { post: jest.fn(), get: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));
jest.mock('axios', () => {
  const mAxios = {
    post: jest.fn(),
    get: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    create: jest.fn(() => mAxios),
    interceptors: {
      request: { use: jest.fn(), eject: jest.fn() },
      response: { use: jest.fn(), eject: jest.fn() },
    },
  };
  return mAxios;
});
jest.mock('./hooks/components/InputForm/InputForm', () => ({ onChange, ...props }) =>
  <input {...props} onChange={event => onChange(event.target.value)} />);
jest.mock('./hooks/components/ButtonComponent/ButtonComponent', () => ({ disabled, onClick, textButton }) =>
  <button disabled={disabled} onClick={onClick}>{textButton}</button>);
jest.mock('antd', () => ({ Image: () => null }));
jest.mock('./hooks/components/DefaultComponent/DefaultComponent.jsx', () => ({ children }) => <>{children}</>);
jest.mock('./Routes/index.js', () => {
  const { useNavigate } = require('react-router-dom');
  function MockHomePage() {
    const navigate = useNavigate();
    return <button onClick={() => navigate('/next')}>Next</button>;
  }
  return { routes: [
    { path: '/sign-in', element: require('./pages/SignInPage/SignInPage').default },
    { path: '/', element: MockHomePage },
    { path: '/next', element: () => <div>Next page</div> },
  ] };
});

const token = (seconds = 3600) => `e30.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + seconds }))}.sig`;
const profile = { User_ID: 'USR006', Username: 'hanh_h', isAdmin: false };
const renderSession = (children = <App />) => {
  const store = configureStore({ reducer: { user: userReducer } });
  const view = render(<React.StrictMode><Provider store={store}><UserProvider>{children}</UserProvider></Provider></React.StrictMode>);
  return { ...view, store };
};
beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, '', '/');
  jest.resetAllMocks();
  window.alert = jest.fn();
});
afterEach(() => jest.useRealTimers());

test('login profile retry through App and UserProvider completes navigation', async () => {
  window.history.replaceState({}, '', '/sign-in');
  httpClient.post.mockResolvedValue({ data: { token: token() } });
  fetchSessionProfile.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(profile);
  const { store } = renderSession();
  fireEvent.change(await screen.findByPlaceholderText('Username'), { target: { value: 'hanh_h' } });
  fireEvent.change(screen.getByPlaceholderText('password'), { target: { value: 'demo-password' } });
  fireEvent.click(screen.getByText('Đăng nhập'));
  fireEvent.click(await screen.findByText('Thử lại'));
  expect(await screen.findByText('Next')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/');
  expect(store.getState().user.sessionStatus).toBe('authenticated');
  expect(fetchSessionProfile).toHaveBeenCalledTimes(2);
});

test('login retry preserves the requested internal destination through App and UserProvider', async () => {
  window.history.replaceState({ usr: { from: '/next?learning=1' } }, '', '/sign-in');
  httpClient.post.mockResolvedValue({ data: { token: token() } });
  fetchSessionProfile.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(profile);
  renderSession();
  fireEvent.change(await screen.findByPlaceholderText('Username'), { target: { value: 'hanh_h' } });
  fireEvent.change(screen.getByPlaceholderText('password'), { target: { value: 'demo-password' } });
  fireEvent.click(screen.getByText('Đăng nhập'));
  fireEvent.click(await screen.findByText('Thử lại'));
  expect(await screen.findByText('Next page')).toBeInTheDocument();
  expect(window.location.pathname + window.location.search).toBe('/next?learning=1');
});

test('refresh restores Redux once, including StrictMode, and route changes do not reload profile', async () => {
  localStorage.setItem('access_token', token());
  fetchSessionProfile.mockResolvedValue(profile);
  const { store } = renderSession();
  fireEvent.click(await screen.findByText('Next'));
  expect(await screen.findByText('Next page')).toBeInTheDocument();
  expect(fetchSessionProfile).toHaveBeenCalledTimes(1);
  expect(store.getState().user).toMatchObject({ id: 'USR006', isAdmin: false });
});

test('network failure shows retry and does not give admin access', async () => {
  localStorage.setItem('access_token', token());
  fetchSessionProfile.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(profile);
  const { store } = renderSession();
  fireEvent.click(await screen.findByText('Thử lại'));
  expect(await screen.findByText('Next')).toBeInTheDocument();
  expect(store.getState().user.isAdmin).toBe(false);
});

function SessionProbe({ loginToken }) {
  const { login, logout, status, user } = useUser();
  const [completed, setCompleted] = React.useState(false);
  return <>
    <span>{status}:{user?.id || 'guest'}</span>
    <button onClick={async () => { await login({ token: loginToken, isAdmin: true }); setCompleted(true); }}>Login</button>
    <button onClick={logout}>Logout</button>
    {completed && <span>Login finished</span>}
  </>;
}

test('login promise waits for profile and ignores admin flag from login response; logout clears storage', async () => {
  let resolve;
  fetchSessionProfile.mockReturnValue(new Promise((yes) => { resolve = yes; }));
  renderSession(<SessionProbe loginToken={token()} />);
  await screen.findByText('anonymous:guest');
  fireEvent.click(screen.getByText('Login'));
  expect(screen.queryByText('Login finished')).not.toBeInTheDocument();
  await act(async () => resolve(profile));
  expect(await screen.findByText('Login finished')).toBeInTheDocument();
  expect(screen.getByText('authenticated:USR006')).toBeInTheDocument();
  fireEvent.click(screen.getByText('Logout'));
  expect(screen.getByText('anonymous:guest')).toBeInTheDocument();
  expect(localStorage.length).toBe(0);
});

test('expiry logs out an already authenticated session without route navigation', async () => {
  jest.useFakeTimers();
  localStorage.setItem('access_token', token(5));
  fetchSessionProfile.mockResolvedValue(profile);
  renderSession(<SessionProbe />);
  await waitFor(() => expect(screen.getByText('authenticated:USR006')).toBeInTheDocument());
  act(() => jest.advanceTimersByTime(6000));
  expect(screen.getByText('anonymous:guest')).toBeInTheDocument();
  expect(localStorage.getItem('access_token')).toBeNull();
});
