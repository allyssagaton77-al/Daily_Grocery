import { Link, useNavigate } from 'react-router-dom';
import Icon from './Icon';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Header({ title = 'Daily Grocery', subtitle, showBack = false }) {
  const navigate = useNavigate();
  const { count } = useCart();
  const { isAuthenticated, isAdmin, logout } = useAuth();

  const signOut = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="app-header">
      <div className="header-row">
        {showBack ? (
          <button className="icon-button" onClick={() => navigate(-1)} aria-label="Go back">
            <Icon name="back" />
          </button>
        ) : (
          <Link
            to={isAdmin ? '/admin' : '/'}
            className="brand"
            aria-label={isAdmin ? 'Admin dashboard' : 'Daily Grocery home'}
          >
            <span className="brand-mark"><Icon name={isAdmin ? 'edit' : 'leaf'} size={20} /></span>
            <span>
              <strong>{isAdmin ? 'Daily Grocery Admin' : 'Daily Grocery'}</strong>
              <small>{isAdmin ? 'store manager' : 'fresh at your door'}</small>
            </span>
          </Link>
        )}
        <div className="header-actions">
          {isAdmin ? (
            <button type="button" className="text-button header-signout" onClick={signOut} aria-label="Sign out of admin">
              <Icon name="logout" size={17} /> Sign out
            </button>
          ) : (
            <>
              <Link to="/cart" className="icon-button cart-button" aria-label={`Cart, ${count} items`}>
                <Icon name="cart" />
                {count > 0 && <span className="badge">{count > 99 ? '99+' : count}</span>}
              </Link>
              {isAuthenticated ? (
                <button type="button" className="text-button header-signout" onClick={signOut} aria-label="Sign out" title="Sign out">
                  <Icon name="logout" size={17} /> Sign out
                </button>
              ) : (
                <Link to="/login" className="icon-button" aria-label="Sign in">
                  <Icon name="user" />
                </Link>
              )}
            </>
          )}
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
