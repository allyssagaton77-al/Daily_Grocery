import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { NetworkStatusProvider } from './context/NetworkStatusContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy-loaded routes keep the initial bundle small (Lighthouse performance).
const Home = lazy(() => import('./pages/Home'));
const Products = lazy(() => import('./pages/Products'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const AIAssistant = lazy(() => import('./pages/AIAssistant'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const PaymentReturn = lazy(() => import('./pages/PaymentReturn'));
const Orders = lazy(() => import('./pages/Orders'));
const OrderDetail = lazy(() => import('./pages/OrderDetail'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RouteLoader() {
  return <div className="center-pad"><div className="spinner" aria-label="Loading page" /></div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <NetworkStatusProvider>
        <AuthProvider>
          <CartProvider>
            <Suspense fallback={<RouteLoader />}>
              <Routes>
                <Route element={<Layout />}>
                  <Route index element={<Home />} />
                  <Route path="products" element={<Products />} />
                  <Route path="products/:id" element={<ProductDetail />} />
                  <Route path="ai-assistant" element={<AIAssistant />} />
                  <Route path="cart" element={<Cart />} />
                  <Route path="payment/success" element={<PaymentReturn variant="success" />} />
                  <Route path="payment-success" element={<PaymentReturn variant="success" />} />
                  <Route path="payment/cancelled" element={<PaymentReturn variant="cancelled" />} />
                  <Route path="payment-failed" element={<PaymentReturn variant="cancelled" />} />
                  <Route path="login" element={<Login />} />
                  <Route path="register" element={<Register />} />

                  <Route element={<ProtectedRoute />}>
                    <Route path="checkout" element={<Checkout />} />
                    <Route path="orders" element={<Orders />} />
                    <Route path="orders/:id" element={<OrderDetail />} />
                  </Route>

                  <Route element={<ProtectedRoute adminOnly />}>
                    <Route path="admin/*" element={<Admin />} />
                  </Route>

                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </Suspense>
          </CartProvider>
        </AuthProvider>
      </NetworkStatusProvider>
    </BrowserRouter>
  );
}
