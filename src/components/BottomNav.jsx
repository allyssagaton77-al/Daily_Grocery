import { NavLink } from 'react-router-dom';
import Icon from './Icon';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const tabs = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/products', label: 'Shop', icon: 'grid' },
  { to: '/ai-assistant', label: 'AI', icon: 'sparkles' },
  { to: '/cart', label: 'Cart', icon: 'cart' },
];

export default function BottomNav() {
  const { count } = useCart();
  const { isAuthenticated, isAdmin } = useAuth();
  const items = [
    ...tabs,
    isAdmin
      ? { to: '/admin', label: 'Admin', icon: 'edit' }
      : { to: isAuthenticated ? '/orders' : '/login', label: isAuthenticated ? 'Orders' : 'Login', icon: isAuthenticated ? 'package' : 'user' },
  ];

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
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
    </nav>
  );
}
