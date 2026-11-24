import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import ErrorAlert from '../components/ErrorAlert';
import { useAuth } from '../context/AuthContext';
import { useNetworkStatus } from '../context/NetworkStatusContext';
import { validateFields, validators } from '../utils/validators';

const RULES = {
  name: validators.name,
  email: validators.email,
  phone: validators.phone,
  password: validators.password,
};

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { online } = useNetworkStatus();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [busy, setBusy] = useState(false);

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = validateFields(form, RULES);
    if (form.confirm !== form.password) nextErrors.confirm = 'Passwords do not match.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length || !online) return;
    setBusy(true);
    setApiError(null);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password });
      navigate('/', { replace: true });
    } catch (err) {
      setApiError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page auth-page">
      <div className="auth-hero"><span className="brand-mark large"><Icon name="leaf" size={30} /></span><h1>Create account</h1><p>Faster checkout and a simple order history.</p></div>
      <ErrorAlert error={apiError} />
      <form onSubmit={submit} noValidate className="auth-form">
        <div className="field"><label htmlFor="reg-name">Full name</label><input id="reg-name" className="input" autoComplete="name" value={form.name} onChange={update('name')} aria-invalid={!!errors.name} />{errors.name && <span className="field-error">{errors.name}</span>}</div>
        <div className="field"><label htmlFor="reg-email">Email</label><input id="reg-email" className="input" type="email" autoComplete="email" value={form.email} onChange={update('email')} aria-invalid={!!errors.email} />{errors.email && <span className="field-error">{errors.email}</span>}</div>
        <div className="field"><label htmlFor="reg-phone">Mobile number</label><input id="reg-phone" className="input" inputMode="tel" autoComplete="tel" placeholder="09XX XXX XXXX" value={form.phone} onChange={update('phone')} aria-invalid={!!errors.phone} />{errors.phone && <span className="field-error">{errors.phone}</span>}</div>
        <div className="field"><label htmlFor="reg-password">Password</label><input id="reg-password" className="input" type="password" autoComplete="new-password" value={form.password} onChange={update('password')} aria-invalid={!!errors.password} />{errors.password && <span className="field-error">{errors.password}</span>}</div>
        <div className="field"><label htmlFor="reg-confirm">Confirm password</label><input id="reg-confirm" className="input" type="password" autoComplete="new-password" value={form.confirm} onChange={update('confirm')} aria-invalid={!!errors.confirm} />{errors.confirm && <span className="field-error">{errors.confirm}</span>}</div>
        <button className="button block" type="submit" disabled={busy || !online}>{busy ? 'Creating account…' : 'Sign up'}</button>
      </form>
      <p className="center muted">Already have an account? <Link to="/login" className="text-button">Sign in</Link></p>
    </div>
  );
}
