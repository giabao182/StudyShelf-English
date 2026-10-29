import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import ProfilePage from '../../pages/ProfilePage/ProfilePage';
import ForgotPasswordPage from '../../pages/ForgotPasswordPage/ForgotPasswordPage';
import httpClient from '../../Services/httpClient';

let mockUser;
const mockDispatch = jest.fn();
jest.mock('react-redux', () => ({
    useSelector: fn => fn({ user: mockUser }),
    useDispatch: () => mockDispatch,
    useStore: () => ({ getState: () => ({ user: mockUser }) }),
}));
jest.mock('../../Services/httpClient', () => ({ __esModule: true, default: { get: jest.fn(), put: jest.fn(), post: jest.fn() } }));
const profile = { User_ID: 'USR001', Username: 'bao', First_name: 'Bao', Last_name: 'Nguyen', Email: 'bao@example.com', Street: 'Old address', City: 'HCM', Country: 'Vietnam', isAdmin: false };
let client;
function mount(page) {
    client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
    const wrap = content => <QueryClientProvider client={client}><MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>{content}</MemoryRouter></QueryClientProvider>;
    const view = render(wrap(page));
    return { ...view, rerender: content => view.rerender(wrap(content)) };
}
beforeEach(() => {
    jest.clearAllMocks();
    mockUser = { id: 'USR001', name: 'bao', access_token: 'current-token' };
    httpClient.get.mockResolvedValue({ data: profile });
    httpClient.put.mockResolvedValue({ data: { message: 'saved' } });
});
afterEach(() => { cleanup(); client?.clear(); });

test('guest profile asks for login without requesting private data', () => {
    mockUser = {};
    mount(<ProfilePage />);
    expect(screen.getByRole('link', { name: 'Đăng nhập' })).toHaveAttribute('href', '/sign-in');
    expect(httpClient.get).not.toHaveBeenCalled();
});

test('profile updates only editable contact fields and keeps the current session', async () => {
    mount(<ProfilePage />);
    await screen.findByLabelText('Tên');
    fireEvent.change(screen.getByLabelText('Tên'), { target: { value: '  Gia Bao  ' } });
    fireEvent.change(screen.getByLabelText('Địa chỉ'), { target: { value: 'New address' } });
    httpClient.get.mockResolvedValue({ data: { ...profile, First_name: 'Gia Bao', Street: 'New address' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Lưu thay đổi' }).closest('form'));
    await waitFor(() => expect(httpClient.put).toHaveBeenCalledWith('/profile', {
        firstName: 'Gia Bao', lastName: 'Nguyen', email: 'bao@example.com', street: 'New address', city: 'HCM', country: 'Vietnam',
    }));
    await waitFor(() => expect(mockDispatch).toHaveBeenCalledWith(expect.objectContaining({
        type: 'user/updateUser', payload: expect.objectContaining({ id: 'USR001', access_token: 'current-token', First_name: 'Gia Bao' }),
    })));
    expect(await screen.findByRole('status')).toHaveTextContent('Đã lưu thông tin cá nhân.');
});

test('profile API rejection preserves entered fields and does not replace the session', async () => {
    httpClient.put.mockRejectedValue({ response: { status: 400, data: { error: 'Email đã tồn tại.' } } });
    mount(<ProfilePage />);
    await screen.findByLabelText('Email');
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'other@example.com' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Lưu thay đổi' }).closest('form'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Email đã tồn tại.');
    expect(screen.getByLabelText('Email')).toHaveValue('other@example.com');
    expect(mockDispatch).not.toHaveBeenCalled();
});

test('forgot password view provides no form that can request a legacy reset token', () => {
    const { container } = mount(<ForgotPasswordPage />);
    expect(container.querySelector('form')).toBeNull();
    expect(httpClient.post).not.toHaveBeenCalled();
});

test('a save response arriving after logout cannot restore private identity or token', async () => {
    let resolve;
    httpClient.put.mockReturnValue(new Promise(yes => { resolve = yes; }));
    const view = mount(<ProfilePage />);
    await screen.findByLabelText('Tên');
    fireEvent.submit(screen.getByRole('button', { name: 'Lưu thay đổi' }).closest('form'));
    await waitFor(() => expect(httpClient.put).toHaveBeenCalled());
    mockUser = {};
    view.rerender(<ProfilePage />);
    await act(async () => resolve({ data: { message: 'saved' } }));
    expect(mockDispatch).not.toHaveBeenCalled();
    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('link', { name: 'Đăng nhập' })).toBeInTheDocument();
});

test.each([
    ['logout', {}],
    ['account switch', { id: 'USR002', name: 'phong', access_token: 'other-token', sessionStatus: 'authenticated' }],
    ['token replacement', { id: 'USR001', name: 'bao', access_token: 'new-token', sessionStatus: 'authenticated' }],
])('profile save checks the store before React renders after %s', async (_scenario, nextUser) => {
    let resolve;
    httpClient.put.mockReturnValue(new Promise(yes => { resolve = yes; }));
    mount(<ProfilePage />);
    await screen.findByLabelText('Email');
    fireEvent.submit(screen.getByRole('button', { name: 'Lưu thay đổi' }).closest('form'));
    await waitFor(() => expect(httpClient.put).toHaveBeenCalled());
    mockUser = nextUser; // Deliberately do not rerender: the Redux change happens first.
    await act(async () => resolve({ data: { message: 'saved' } }));
    expect(mockDispatch).not.toHaveBeenCalled();
    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(client.getQueryData(['personal-profile', 'USR001'])).toEqual(profile);
});

test('switching accounts during the profile refresh discards the old response and cache write', async () => {
    let resolve;
    httpClient.get.mockResolvedValueOnce({ data: profile })
        .mockReturnValueOnce(new Promise(yes => { resolve = yes; }));
    mount(<ProfilePage />);
    await screen.findByLabelText('Email');
    fireEvent.submit(screen.getByRole('button', { name: 'Lưu thay đổi' }).closest('form'));
    await waitFor(() => expect(httpClient.get).toHaveBeenCalledTimes(2));
    mockUser = { id: 'USR002', name: 'phong', access_token: 'other-token', sessionStatus: 'authenticated' };
    await act(async () => resolve({ data: { ...profile, First_name: 'Late update' } }));
    expect(mockDispatch).not.toHaveBeenCalled();
    expect(client.getQueryData(['personal-profile', 'USR001'])).toEqual(profile);
    expect(client.getQueryData(['personal-profile', 'USR002'])).toBeUndefined();
});
