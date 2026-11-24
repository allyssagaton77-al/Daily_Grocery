import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import ErrorAlert from '../components/ErrorAlert';
import { useAuth } from '../context/AuthContext';
import { useNetworkStatus } from '../context/NetworkStatusContext';
import { validateFields, validators } from '../utils/validators';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { online } = useNetworkStatus();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = validateFields(form, { email: validators.email, password: validators.password });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length || !online) return;
    setBusy(true);
    setApiError(null);
    try {
      const user = await login(form);
      navigate(location.state?.from || (['admin', 'staff'].includes(user?.role) ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setApiError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page auth-page">
      <div className="auth-hero"><span className="brand-mark large"><Icon name="leaf" size={30} /></span><h1>Welcome back</h1><p>Sign in to check out and view your orders.</p></div>
      {!online && <div className="notice"><Icon name="offline" size={16} /> Sign-in needs a connection.</div>}
      <ErrorAlert error={apiError} />
      <form onSubmit={submit} noValidate className="auth-form">
        <div className="field">
          <label htmlFor="login-email">Email</label>
          <input id="login-email" className="input" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-invalid={!!errors.email} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
        <div className="field">
          <label htmlFor="login-password">Password</label>
          <input id="login-password" className="input" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} aria-invalid={!!errors.password} />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>
        <button className="button block" type="submit" disabled={busy || !online}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="center muted">New here? <Link to="/register" className="text-button">Create an account</Link></p>
    </div>
  );
}
