import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from './Header';
import BottomNav from './BottomNav';
import OfflineBanner from './OfflineBanner';
import InstallPrompt from './InstallPrompt';
import { useAuth } from '../context/AuthContext';

const TITLES = {
  '/products': 'Shop all products',
  '/ai-assistant': 'AI Assistant',
  '/cart': 'Shopping Cart',
  '/checkout': 'Checkout',
  '/orders': 'My Order',
  '/login': 'Welcome back',
  '/register': 'Create account',
  '/admin': 'Store manager',
  '/admin/orders': 'Customer orders',
  '/admin/products': 'Catalog & stock',
};

const AUTH_PATHS = new Set(['/login', '/register']);

export default function Layout() {
  const { pathname } = useLocation();
  const { isAdmin } = useAuth();
  const isDetail = /^\/(products|orders)\/[^/]+/.test(pathname);
  const isPayment = pathname.startsWith('/payment/');
  const isAdminArea = pathname === '/admin' || pathname.startsWith('/admin/');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  // Admins get the manager console only; customer shopping pages stay separate.
  if (isAdmin && !isAdminArea && !AUTH_PATHS.has(pathname)) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div className={`app-shell${isAdminArea ? ' admin-shell' : ''}`}>
      <OfflineBanner />
      <Header
        title={isDetail ? (pathname.startsWith('/orders/') ? 'Order Details' : 'Product Details') : TITLES[pathname] || 'Daily Grocery'}
        showBack={isDetail || isPayment || pathname === '/checkout'}
      />
      <main id="main-content">
        <Outlet />
      </main>
      <footer className="app-footer">
        {isAdminArea ? (
          <>
            <p>Daily Grocery · Store manager console</p>
            <p className="muted">Buyer and order data is visible to admin/staff only.</p>
          </>
        ) : (
          <>
            <p>© {new Date().getFullYear()} Daily Grocery · Fresh at your door</p>
            <p className="muted">Payments by Maya / PayMongo · AI-assisted discovery</p>
          </>
        )}
      </footer>
      <BottomNav />
      {!isAdminArea && <InstallPrompt />}
    </div>
  );
}
