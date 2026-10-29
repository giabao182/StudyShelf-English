// src/context/AuthContext.jsx
// Adapter bọc Redux theo PHONG-02: Redux state.user là nguồn phiên duy nhất
// Không lưu cờ is_admin riêng trong localStorage, giữ giao diện useUser() tương thích HeaderComponent

import React, { createContext, useContext, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { jwtDecode } from 'jwt-decode';
import { loadSession, clearSession } from '../redux/slide/userSlide';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const dispatch = useDispatch();
  const reduxUser = useSelector((state) => state.user);

  const isAdmin = !!reduxUser?.isAdmin;
  const user = reduxUser?.id ? { id: reduxUser.id, name: reduxUser.name } : null;

  useEffect(() => {
    // Single bootstrap location; thunk condition deduplicates StrictMode effects.
    dispatch(loadSession(localStorage.getItem('access_token')));
  }, [dispatch]);

  const login = useCallback(async (data) => {
    if (!data?.token) throw new Error('Máy chủ không trả token đăng nhập.');
    const result = await dispatch(loadSession(data.token));
    if (!loadSession.fulfilled.match(result)) {
      throw new Error(result.payload?.message || 'Phiên đăng nhập đã thay đổi.');
    }
    return result.payload;
  }, [dispatch]);

  const logout = useCallback(() => dispatch(clearSession()), [dispatch]);
  const retry = useCallback(() => dispatch(loadSession(localStorage.getItem('access_token'))), [dispatch]);

  useEffect(() => {
    if (reduxUser.sessionStatus !== 'authenticated') return;
    const expiresAt = jwtDecode(reduxUser.access_token).exp * 1000;
    let timer;
    const checkExpiry = () => {
      const remaining = expiresAt - Date.now();
      if (remaining <= 0) logout();
      else timer = setTimeout(checkExpiry, Math.min(remaining, 2147483647));
    };
    checkExpiry();
    return () => clearTimeout(timer);
  }, [reduxUser.sessionStatus, reduxUser.access_token, logout]);

  const contextValue = {
    user,
    isAdmin,
    loading: ['idle', 'loading'].includes(reduxUser.sessionStatus),
    status: reduxUser.sessionStatus,
    error: reduxUser.sessionError,
    retry,
    login,
    logout
  };

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
