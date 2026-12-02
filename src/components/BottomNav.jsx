import { NavLink, useNavigate } from 'react-router-dom';
import Icon from './Icon';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const customerTabs = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/products', label: 'Shop', icon: 'grid' },
  { to: '/ai-assistant', label: 'AI', icon: 'sparkles' },
  { to: '/cart', label: 'Cart', icon: 'cart' },
];

const adminTabs = [
  { to: '/admin', label: 'Dashboard', icon: 'grid', end: true },
  { to: '/admin/orders', label: 'Orders', icon: 'package' },
  { to: '/admin/products', label: 'Products', icon: 'bag' },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const { count } = useCart();
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const items = isAdmin
    ? adminTabs
    : [
        ...customerTabs,
        { to: isAuthenticated ? '/orders' : '/login', label: isAuthenticated ? 'Orders' : 'Login', icon: isAuthenticated ? 'package' : 'user' },
      ];

  const signOut = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <nav className={`bottom-nav${isAdmin ? ' admin-nav' : ''}`} aria-label={isAdmin ? 'Admin navigation' : 'Main navigation'}>
      {items.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) => `nav-tab${isActive ? ' active' : ''}`}
        >
          <span className="nav-icon-wrap">
            <Icon name={tab.icon} size={22} />
            {tab.icon === 'cart' && count > 0 && <span className="nav-dot" />}
          </span>
          <span className="nav-label">{tab.label}</span>
        </NavLink>
      ))}
      {isAdmin && (
        <button type="button" className="nav-tab nav-action" onClick={signOut} aria-label="Sign out" title="Sign out">
          <span className="nav-icon-wrap"><Icon name="logout" size={22} /></span>
          <span className="nav-label">Sign out</span>
        </button>
      )}
    </nav>
  );
}
