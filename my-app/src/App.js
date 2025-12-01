import React, { Fragment, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import DefaultComponent from './hooks/components/DefaultComponent/DefaultComponent.jsx';
import { routes } from './Routes/index.js';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { jwtDecode } from 'jwt-decode';
import { updateUser } from './redux/slide/userSlide';

// Component wrapper để listen route changes
function AppContent() {
  const location = useLocation();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const isAdmin = user.isAdmin;

  const [isLoading, setIsLoading] = useState(true);

  // -------- FUNCTION TÁCH RA NGOÀI ----------
  const handleGetDetailUser = async (id, token) => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      dispatch(updateUser({
        ...res.data,
        access_token: token
      }));
    } catch (error) {
      console.error('Error fetching user details:', error);
      localStorage.removeItem('access_token');
    }
  };

  const checkSession = async () => {
    const token = localStorage.getItem('access_token');

    if (token) {
      try {
        const decoded = jwtDecode(token);
        const isValid = decoded.exp * 1000 > Date.now();

        if (isValid) {
          await handleGetDetailUser(decoded.id, token);
        } else {
          localStorage.removeItem('access_token');
        }
      } catch (error) {
        console.error('Invalid token:', error);
        localStorage.removeItem('access_token');
      }
    }

    setIsLoading(false);
  };
  // -------------------------------------------

  // Check session lần đầu khi mount
  useEffect(() => {
    checkSession();
  }, []);

  // Re-check session mỗi khi route thay đổi
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const isValid = decoded.exp * 1000 > Date.now();

        if (isValid && !user.id) {
          // Nếu có token hợp lệ nhưng user chưa được load
          handleGetDetailUser(decoded.id, token);
        }
      } catch (error) {
        console.error('Token validation error:', error);
      }
    }

    // Trigger event để update cart counter
    window.dispatchEvent(new Event('cartUpdated'));
  }, [location.pathname]); // Chạy mỗi khi pathname thay đổi

  if (isLoading) return <div>Loading session...</div>;

  return (
    <Routes>
      {routes.map((route) => {
        const Page = route.element;
        const Layout = route.isShowHeader ? DefaultComponent : Fragment;

        // Logic bảo vệ route:
        const isCheckAuth = !route.isPrivate || isAdmin;

        if (!isCheckAuth) return null;

        return (
          <Route
            key={route.path}
            path={route.path}
            element={
              <Layout>
                <Page />
              </Layout>
            }
          />
        );
      })}
    </Routes>
  );
}

function App() {
  return (
    <div>
      <Router>
        <AppContent />
      </Router>
    </div>
  );
}

export default App;