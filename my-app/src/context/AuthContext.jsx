// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import { jwtDecode } from 'jwt-decode';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true); 

    // Hàm phục hồi trạng thái từ LocalStorage khi App tải lại
    const restoreSession = () => {
        const token = localStorage.getItem('access_token');
        const name = localStorage.getItem('user_name');
        const adminStatus = localStorage.getItem('is_admin') === 'true'; 

        if (token) {
            const decoded = jwtDecode(token);
            // QUAN TRỌNG: Kiểm tra Token còn hạn không
            if (decoded.exp * 1000 > Date.now()) {
                // Token còn hạn, phục hồi user
                setUser({
                    name: name,
                    id: decoded.id, 
                });
                setIsAdmin(adminStatus);
            } else {

                localStorage.removeItem('access_token');
                localStorage.removeItem('user_name');
                localStorage.removeItem('is_admin'); 
                setUser(null);
                setIsAdmin(false);
                
            }
        }
        setLoading(false); 
    };

    // HÀM MỚI: Cập nhật state và localStorage sau khi đăng nhập thành công
    const login = (data) => {
        const { token, isAdmin, name, id } = data;
        
        // 1. Lưu vào LocalStorage (Đảm bảo Token còn đó khi refresh)
        localStorage.setItem('access_token', token);
        localStorage.setItem('user_name', name);
        localStorage.setItem('is_admin', isAdmin); 
        localStorage.setItem('user_id', id);

        // 2. Cập nhật state (Đảm bảo app biết user đã đăng nhập ngay lập tức)
        setUser({ name: name, id: jwtDecode(token).id });
        setIsAdmin(isAdmin);
    };
    
    const logout = () => {
        // [QUAN TRỌNG]: Xóa từng mục để đảm bảo không còn dữ liệu phiên nào sót lại
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_name');
        localStorage.removeItem('is_admin'); 
        localStorage.removeItem('user_id');
        
        // Cập nhật state trong ứng dụng
        setUser(null);
        setIsAdmin(false);
    };

    useEffect(() => {
        restoreSession();
    }, []);

    const contextValue = {
        user,
        isAdmin,
        loading,
        login, // <-- Export hàm mới
        logout,
    };

    return (
        <UserContext.Provider value={contextValue}>
            {/* Chỉ render app khi đã load xong */}
            {loading ? <div>Đang tải phiên đăng nhập...</div> : children} 
        </UserContext.Provider>
    );
};


export const useUser = () => useContext(UserContext);