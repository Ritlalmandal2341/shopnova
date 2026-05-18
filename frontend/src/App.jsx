import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { HelmetProvider } from 'react-helmet-async';
import store from './store';
import Layout from './components/layout/Layout';
import AdminLayout from './components/admin/AdminLayout';
import { ProtectedRoute, AdminRoute, GuestRoute } from './components/common/ProtectedRoute';
import { getMe, selectIsAuthenticated } from './store/slices/authSlice';
import { fetchCart } from './store/slices/cartSlice';
import { selectTheme } from './store/slices/uiSlice';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import DashboardPage from './pages/DashboardPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCategories from './pages/admin/AdminCategories';
import AdminCoupons from './pages/admin/AdminCoupons';

// Loading Fallback
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-primary-600 flex items-center justify-center animate-bounce-soft shadow-glow">
          <svg className="text-white w-6 h-6" fill="none" viewBox="0 0 24 24">
            <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" />
          </svg>
        </div>
        <p className="text-secondary-500 text-sm font-medium animate-pulse">Loading ShopNova...</p>
      </div>
    </div>
  );
}

// Not Found
function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center p-8">
      <div className="text-8xl mb-6">🔍</div>
      <h1 className="text-4xl font-heading font-bold text-secondary-900 dark:text-white mb-3">404</h1>
      <p className="text-xl text-secondary-600 dark:text-secondary-400 mb-8">Page not found</p>
      <a href="/" className="btn-primary btn-lg">Go Back Home</a>
    </div>
  );
}

function AppInner() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const theme = useSelector(selectTheme);

  // Apply theme on mount
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Hydrate auth on load
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(getMe());
      dispatch(fetchCart());
    }
  }, [dispatch]);

  // Handle logout events from axios interceptor
  useEffect(() => {
    const handleLogout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    };
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Main Layout */}
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/:id" element={<ProductDetailPage />} />
            <Route path="categories" element={<ProductsPage />} />

            {/* Guest Only */}
            <Route path="login" element={<GuestRoute><LoginPage /></GuestRoute>} />
            <Route path="register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
            <Route path="forgot-password" element={<ForgotPasswordPage />} />

            {/* Protected */}
            <Route path="dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
            <Route path="orders" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="wishlist" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          </Route>

          {/* Admin Layout */}
          <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="coupons" element={<AdminCoupons />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <Provider store={store}>
        <AppInner />
      </Provider>
    </HelmetProvider>
  );
}
