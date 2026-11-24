import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from './Header';
import BottomNav from './BottomNav';
import OfflineBanner from './OfflineBanner';
import InstallPrompt from './InstallPrompt';

const TITLES = {
  '/products': 'Shop all products',
  '/ai-assistant': 'AI Assistant',
  '/cart': 'Shopping Cart',
  '/checkout': 'Checkout',
  '/orders': 'My Order',
  '/login': 'Welcome back',
  '/register': 'Create account',
  '/admin': 'Store manager',
};

export default function Layout() {
  const { pathname } = useLocation();
  const isDetail = /^\/(products|orders)\/[^/]+/.test(pathname);
  const isPayment = pathname.startsWith('/payment/');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <div className="app-shell">
      <OfflineBanner />
      <Header
        title={isDetail ? (pathname.startsWith('/orders/') ? 'Order Details' : 'Product Details') : TITLES[pathname] || 'Daily Grocery'}
        showBack={isDetail || isPayment || pathname === '/checkout'}
      />
      <main id="main-content">
        <Outlet />
      </main>
      <footer className="app-footer">
        <p>© {new Date().getFullYear()} Daily Grocery · Fresh at your door</p>
        <p className="muted">Payments by Maya / PayMongo · AI-assisted discovery</p>
      </footer>
      <BottomNav />
      <InstallPrompt />
    </div>
  );
}
