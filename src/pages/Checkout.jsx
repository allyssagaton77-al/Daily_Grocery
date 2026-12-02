import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import ErrorAlert from '../components/ErrorAlert';
import { createCheckout } from '../api/checkout';
import { useCart } from '../context/CartContext';
import { useNetworkStatus } from '../context/NetworkStatusContext';
import { validateFields, validators } from '../utils/validators';
import { formatPrice } from '../utils/currency';

const EMPTY = {
  fullName: '', phone: '', email: '',
  addressLine1: '', addressLine2: '', city: '', postalCode: '', notes: '',
  couponCode: '', paymentMethod: 'maya',
};

const RULES = {
  fullName: validators.name,
  phone: validators.phone,
  email: validators.email,
  addressLine1: validators.required('Street address'),
  city: validators.required('City'),
  postalCode: validators.required('Postal code'),
};

export default function Checkout() {
  const { items, summary, canCheckout, clear } = useCart();
  const { online } = useNetworkStatus();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  const update = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!online || !canCheckout || submitting) return;
    const nextErrors = validateFields(form, RULES);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    setApiError(null);
    try {
      const { data } = await createCheckout({
        shipping: {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          addressLine1: form.addressLine1.trim(),
          addressLine2: form.addressLine2.trim(),
          city: form.city.trim(),
          postalCode: form.postalCode.trim(),
          notes: form.notes.trim(),
        },
        couponCode: form.couponCode.trim() || undefined,
        paymentMethod: form.paymentMethod,
      });

      // A new idempotency key is generated per attempt inside createCheckout().
      localStorage.setItem('dg.cache.last-order-id', JSON.stringify(data?.orderId || data?.order?.id || null));
      if (data?.checkoutUrl) {
        clear();
        window.location.href = data.checkoutUrl;
      } else {
        setApiError(new Error('The backend did not return a hosted checkout URL.'));
      }
    } catch (err) {
      setApiError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (!online) {
    return (
      <div className="page">
        <ErrorAlert error={{ code: 'NETWORK_ERROR', message: 'Checkout requires an internet connection.' }} />
        <Link className="button block" to="/cart">Back to cart</Link>
      </div>
    );
  }

  return (
    <div className="page checkout-page">
      <div className="notice subtle"><Icon name="lock" size={15} /> You'll be redirected to Maya or PayMongo's secure hosted page. We never store card details.</div>
      {items.length === 0 && (
        <div className="notice">Your cart is empty. <Link to="/products">Add items</Link> before checking out.</div>
      )}
      <ErrorAlert error={apiError} />

      <form onSubmit={submit} noValidate>
        <div className="checkout-fields">
          <section className="section" aria-labelledby="delivery-heading">
            <h2 id="delivery-heading">Delivery details</h2>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="fullName">Full name</label>
                <input id="fullName" className="input" value={form.fullName} onChange={update('fullName')} autoComplete="name" aria-invalid={!!errors.fullName} />
                {errors.fullName && <span className="field-error">{errors.fullName}</span>}
              </div>
              <div className="field">
                <label htmlFor="phone">Mobile number</label>
                <input id="phone" className="input" value={form.phone} onChange={update('phone')} placeholder="09XX XXX XXXX" inputMode="tel" autoComplete="tel" aria-invalid={!!errors.phone} />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>
              <div className="field full">
                <label htmlFor="email">Email for receipt</label>
                <input id="email" className="input" type="email" value={form.email} onChange={update('email')} autoComplete="email" aria-invalid={!!errors.email} />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
              <div className="field full">
                <label htmlFor="addressLine1">Street address</label>
                <input id="addressLine1" className="input" value={form.addressLine1} onChange={update('addressLine1')} autoComplete="address-line1" aria-invalid={!!errors.addressLine1} />
                {errors.addressLine1 && <span className="field-error">{errors.addressLine1}</span>}
              </div>
              <div className="field full">
                <label htmlFor="addressLine2">Unit / building <span className="muted">(optional)</span></label>
                <input id="addressLine2" className="input" value={form.addressLine2} onChange={update('addressLine2')} autoComplete="address-line2" />
              </div>
              <div className="field">
                <label htmlFor="city">City</label>
                <input id="city" className="input" value={form.city} onChange={update('city')} autoComplete="address-level2" aria-invalid={!!errors.city} />
                {errors.city && <span className="field-error">{errors.city}</span>}
              </div>
              <div className="field">
                <label htmlFor="postalCode">Postal code</label>
                <input id="postalCode" className="input" value={form.postalCode} onChange={update('postalCode')} inputMode="numeric" autoComplete="postal-code" aria-invalid={!!errors.postalCode} />
                {errors.postalCode && <span className="field-error">{errors.postalCode}</span>}
              </div>
              <div className="field full">
                <label htmlFor="notes">Delivery notes <span className="muted">(optional)</span></label>
                <textarea id="notes" className="input" rows="2" value={form.notes} onChange={update('notes')} maxLength={240} />
              </div>
            </div>
          </section>

          <section className="section" aria-labelledby="payment-heading">
            <h2 id="payment-heading">Payment method</h2>
            <div className="payment-options">
              <label className={`payment-option${form.paymentMethod === 'maya' ? ' selected' : ''}`}>
                <input type="radio" name="paymentMethod" value="maya" checked={form.paymentMethod === 'maya'} onChange={update('paymentMethod')} />
                <span className="pay-mark maya">Maya</span>
                <span><strong>Maya</strong><small>Sandbox · GCash &amp; cards</small></span>
              </label>
              <label className={`payment-option${form.paymentMethod === 'paymongo' ? ' selected' : ''}`}>
                <input type="radio" name="paymentMethod" value="paymongo" checked={form.paymentMethod === 'paymongo'} onChange={update('paymentMethod')} />
                <span className="pay-mark paymongo">PM</span>
                <span><strong>PayMongo</strong><small>Sandbox · cards &amp; e-wallets</small></span>
              </label>
            </div>
          </section>

          <section className="section" aria-labelledby="coupon-heading">
            <h2 id="coupon-heading">Coupon <span className="muted">(optional)</span></h2>
            <label className="sr-only" htmlFor="checkout-coupon">Coupon code</label>
            <input id="checkout-coupon" className="input" value={form.couponCode} onChange={update('couponCode')} placeholder="WELCOME10" maxLength={24} />
          </section>
        </div>

        <aside className="checkout-summary">
          <section className="summary-card" aria-label="Final summary">
            <div className="summary-row"><span>Items</span><strong>{items.length}</strong></div>
            <div className="summary-row"><span>Server total</span><strong>{summary ? formatPrice(summary.total || summary.grandTotal || 0) : 'Confirmed at payment'}</strong></div>
            <p className="muted tiny">Taxes, delivery and discounts are calculated by the backend — never by your browser.</p>
            <button className="button block" type="submit" disabled={submitting || !canCheckout}>
              {submitting ? 'Redirecting to secure checkout…' : `Continue to ${form.paymentMethod === 'maya' ? 'Maya' : 'PayMongo'}`}
            </button>
          </section>
        </aside>
      </form>
    </div>
  );
}
