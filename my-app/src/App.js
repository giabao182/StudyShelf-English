import React, { Fragment, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import DefaultComponent from './hooks/components/DefaultComponent/DefaultComponent.jsx';
import { routes } from './Routes/index.js';
import { useUser } from './context/AuthContext';

// Component wrapper để listen route changes
function AppContent() {
  const location = useLocation();
  const { isAdmin, loading, status, error, retry, logout } = useUser();

  useEffect(() => {
    window.dispatchEvent(new Event('cartUpdated'));
  }, [location.pathname]);

  if (loading) return <div role="status">Đang tải phiên đăng nhập...</div>;
  if (status === 'error') return (
    <div role="alert">
      <p>{error}</p>
      <button onClick={retry}>Thử lại</button>
      <button onClick={logout}>Tiếp tục khi chưa đăng nhập</button>
    </div>
  );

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
