import { Link } from 'react-router-dom';
import Icon from '../components/Icon';

export default function NotFound() {
  return (
    <div className="page center-pad">
      <div className="empty-illustration"><Icon name="search" size={40} /></div>
      <h1>Page not found</h1>
      <p className="muted">That aisle doesn't exist. Let's get you back to the fresh stuff.</p>
      <div className="return-actions">
        <Link className="button" to="/">Go home</Link>
        <Link className="button ghost" to="/products">Browse products</Link>
      </div>
    </div>
  );
}
