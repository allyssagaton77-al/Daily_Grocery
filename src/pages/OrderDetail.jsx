import { Link, useParams } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import ErrorAlert from '../components/ErrorAlert';
import { ListSkeleton } from '../components/SkeletonLoader';
import { getOrder } from '../api/orders';
import { useApi } from '../hooks/useApi';
import { useNetworkStatus } from '../context/NetworkStatusContext';
import { formatDate, formatPrice } from '../utils/currency';

export default function OrderDetail() {
  const { id } = useParams();
  const { online } = useNetworkStatus();
  const order = useApi((signal) => getOrder(id, signal), [id], { enabled: online });
  const data = order.data?.data;

  if (order.loading) return <div className="page"><ListSkeleton count={4} /></div>;
  if (order.error || !data) {
    return <div className="page"><ErrorAlert error={order.error} onRetry={order.reload} /></div>;
  }

  return (
    <div className="page order-detail">
      <div className="section-head">
        <div>
          <span className="eyebrow">Order #{data.orderNumber || data.id}</span>
          <h1>Order Details</h1>
          <p className="muted">Placed {formatDate(data.createdAt)}</p>
        </div>
        <StatusBadge status={data.status} />
      </div>

      <section className="section" aria-labelledby="items-heading">
        <h2 id="items-heading">Items</h2>
        <div className="stack">
          {(data.items || []).map((item, index) => (
            <div className="cart-item" key={item.id || index}>
              <img src={item.image || item.product?.image || '/icons/icon-192.png'} alt={item.name} width="80" height="80" loading="lazy" />
              <div className="cart-item-info">
                <strong>{item.name || item.product?.name}</strong>
                <span className="muted">{item.quantity} × {formatPrice(item.unitPrice || item.price || 0)}</span>
              </div>
              <strong className="line-total">{formatPrice(item.lineTotal || (item.quantity || 0) * (item.unitPrice || item.price || 0))}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="ship-heading">
        <h2 id="ship-heading">Delivery</h2>
        <p>{data.shipping?.fullName}<br />{data.shipping?.addressLine1}{data.shipping?.addressLine2 ? `, ${data.shipping.addressLine2}` : ''}<br />{data.shipping?.city} {data.shipping?.postalCode}</p>
        {data.shipping?.notes && <p className="muted">Note: {data.shipping.notes}</p>}
      </section>

      <section className="summary-card" aria-label="Order totals">
        <div className="receipt-head">
          <span className="pay-mark visa">VISA</span>
          <div>
            <strong>{data.paymentProvider === 'maya' ? 'Maya' : data.paymentProvider === 'paymongo' ? 'PayMongo' : 'Card payment'}</strong>
            <span className="muted tiny">•••• {String(data.cardLast4 || data.providerPaymentId || '1234').slice(-4)}</span>
          </div>
          <StatusBadge status={data.paymentStatus || 'pending_payment'} />
        </div>
        <div className="summary-row"><span>Payment status</span><StatusBadge status={data.paymentStatus || 'pending_payment'} /></div>
        <div className="summary-row total"><span>Total</span><strong>{formatPrice(data.total || data.grandTotal || 0)}</strong></div>
      </section>

      <Link className="button ghost block" to="/orders">Back to all orders</Link>
    </div>
  );
}
