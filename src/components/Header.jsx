import { Link, useNavigate } from 'react-router-dom';
import Icon from './Icon';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Header({ title = 'Daily Grocery', subtitle, showBack = false }) {
  const navigate = useNavigate();
  const { count } = useCart();
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <header className="app-header">
      <div className="header-row">
        {showBack ? (
          <button className="icon-button" onClick={() => navigate(-1)} aria-label="Go back">
            <Icon name="back" />
          </button>
        ) : (
          <Link to="/" className="brand" aria-label="Daily Grocery home">
            <span className="brand-mark"><Icon name="leaf" size={20} /></span>
            <span>
              <strong>Daily Grocery</strong>
              <small>fresh at your door</small>
            </span>
          </Link>
        )}
        <div className="header-actions">
          {isAdmin && (
            <Link to="/admin" className="icon-button" aria-label="Admin panel">
              <Icon name="edit" />
            </Link>
          )}
          <Link to="/cart" className="icon-button cart-button" aria-label={`Cart, ${count} items`}>
            <Icon name="cart" />
            {count > 0 && <span className="badge">{count > 99 ? '99+' : count}</span>}
          </Link>
          <Link to={isAuthenticated ? '/orders' : '/login'} className="icon-button" aria-label="Account">
            <Icon name="user" />
          </Link>
        </div>
      </div>
      {(title || subtitle) && showBack && (
        <div className="header-title">
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
      )}
    </header>
  );
}
