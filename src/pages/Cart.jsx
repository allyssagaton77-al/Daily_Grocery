import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import QuantityStepper from '../components/QuantityStepper';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';
import { useCart } from '../context/CartContext';
import { useNetworkStatus } from '../context/NetworkStatusContext';
import { validateCoupon } from '../api/coupons';
import { validators } from '../utils/validators';
import { formatPrice } from '../utils/currency';

export default function Cart() {
  const { items, localSubtotal, summary, removeItem, changeQuantity, error: cartError, canCheckout } = useCart();
  const { online } = useNetworkStatus();
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [checking, setChecking] = useState(false);

  const applyCoupon = async (event) => {
    event.preventDefault();
    const invalid = validators.coupon(code);
    if (invalid) return setCouponError(invalid);
    setCouponError('');
    setChecking(true);
    try {
      const { data } = await validateCoupon(code);
      setCoupon(data);
    } catch (err) {
      if (err.code === 'UNAUTHORIZED') setCouponError('Sign in to apply a coupon.');
      else if (!online) setCouponError('Connect to the internet to validate coupons.');
      else setCouponError(err.code === 'COUPON_EXPIRED' ? 'This coupon has expired.' : 'That coupon code is not valid.');
      setCoupon(null);
    } finally {
      setChecking(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="page">
        <EmptyState
          icon="cart"
          title="Your cart is empty"
          description="Add some fresh picks from the store and they'll show up here — even offline."
          action={<Link className="button" to="/products">Start shopping</Link>}
        />
      </div>
    );
  }

  return (
    <div className="page cart-page">
      <div className="section-head">
        <h2>Shopping Cart <span className="muted">({items.length})</span></h2>
        {!online && <span className="notice subtle"><Icon name="offline" size={14} /> Offline cache</span>}
      </div>

      <ErrorAlert error={cartError} />

      <div className="cart-layout">
        <div className="cart-main">
          <div className="stack">
            {items.map((item) => {
              const image = item.image || item.imageUrl || '/icons/icon-192.png';
              return (
                <article className="cart-item" key={item.productId || item.id}>
                  <img src={image} alt={item.name} width="96" height="96" loading="lazy" />
                  <div className="cart-item-info">
                    <strong>{item.name}</strong>
                    <span className="muted">{formatPrice(item.price)} each</span>
                    <div className="cart-item-actions">
                      <QuantityStepper
                        value={item.quantity}
                        onChange={(qty) => changeQuantity(item.productId || item.id, qty)}
                        label={`Quantity for ${item.name}`}
                      />
                      <button className="icon-button tiny danger" onClick={() => removeItem(item.productId || item.id)} aria-label={`Remove ${item.name}`}>
                        <Icon name="trash" size={17} />
                      </button>
                    </div>
                  </div>
                  <strong className="line-total">{formatPrice((Number(item.price) || 0) * (Number(item.quantity) || 0))}</strong>
                </article>
              );
            })}
          </div>

          <section className="section" aria-labelledby="coupon-heading">
            <h2 id="coupon-heading">Have a coupon?</h2>
            <form className="coupon-form" onSubmit={applyCoupon}>
              <label className="sr-only" htmlFor="coupon-code">Coupon code</label>
              <input id="coupon-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="e.g. WELCOME10" maxLength={24} disabled={!online} />
              <button className="button ghost" disabled={!online || checking}>{checking ? 'Checking…' : 'Apply'}</button>
            </form>
            {couponError && <p className="field-error">{couponError}</p>}
            {coupon && <p className="success-text"><Icon name="check" size={14} /> {coupon.code} applied — {coupon.label || 'discount added at checkout'}</p>}
          </section>
        </div>

        <aside className="cart-aside">
          <section className="summary-card" aria-label="Order summary">
            <h2>Order summary</h2>
            <div className="summary-row"><span>Subtotal (local estimate)</span><strong>{formatPrice(localSubtotal)}</strong></div>
            {summary && (
              <>
                <div className="summary-row"><span>Discount</span><strong>−{formatPrice(summary.discount || 0)}</strong></div>
                <div className="summary-row"><span>Delivery</span><strong>{formatPrice(summary.shippingFee || 0)}</strong></div>
                <div className="summary-row total"><span>Server total</span><strong>{formatPrice(summary.total || summary.grandTotal || 0)}</strong></div>
                <p className="muted tiny">Final total is confirmed by the server at checkout.</p>
              </>
            )}
            {!summary && <p className="muted tiny">Connect to the internet to see your authoritative total, taxes and delivery fee.</p>}
            <div className="sticky-action inline">
              <Link
                to={canCheckout ? '/checkout' : '#'}
                className={`button block${!canCheckout ? ' disabled' : ''}`}
                aria-disabled={!canCheckout}
                title={!online ? 'Checkout needs an internet connection' : !online ? '' : 'Sign in to check out'}
                onClick={(e) => { if (!canCheckout) e.preventDefault(); }}
              >
                <Icon name="lock" size={17} /> {!online ? 'Unavailable offline' : 'Proceed to checkout'}
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
