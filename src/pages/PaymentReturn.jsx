import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon';
import SuccessToast from '../components/SuccessToast';
import StatusBadge from '../components/StatusBadge';
import ErrorAlert from '../components/ErrorAlert';
import {
  getOrder,
  getReceipt,
  verifyPayment,
  verifyReceiptPayment,
} from '../api/orders';
import { useApi } from '../hooks/useApi';
import { useNetworkStatus } from '../context/NetworkStatusContext';
import { CACHE_KEYS, readCache } from '../utils/cache';
import { formatPrice, formatDate } from '../utils/currency';

export default function PaymentReturn({ variant = 'success' }) {
  const [params] = useSearchParams();
  const { online } = useNetworkStatus();
  const orderId =
    params.get('order_id') ||
    params.get('orderId') ||
    readCache(CACHE_KEYS.lastOrderId, null);
  const receipt = params.get('receipt') || '';
  const useReceipt = Boolean(orderId && receipt);

  // Informational only: we READ the authoritative status. We never mutate it here.
  // The signed receipt token lets this page work even if the login token expired
  // while the customer was at the payment gateway.
  const order = useApi(
    (signal) => (useReceipt ? getReceipt(orderId, receipt, signal) : getOrder(orderId, signal)),
    [orderId, receipt],
    { enabled: online && Boolean(orderId) },
  );

  const reconcile = async () => {
    if (!orderId || !online) return;
    try {
      if (useReceipt) await verifyReceiptPayment(orderId, receipt);
      else await verifyPayment(orderId);
      order.reload();
    } catch {
      // The read above still shows the server's last known status.
    }
  };

  const data = order.data?.data;
  const cancelled = variant === 'cancelled';
  const [toast, setToast] = useState('');
  const dismissToast = useCallback(() => setToast(''), []);
  const isPaid = Boolean(data && (data.paymentStatus === 'paid' || data.status === 'paid'));

  useEffect(() => {
    if (!isPaid) return;
    setToast(`Payment confirmed — order ${data.orderNumber || data.id} is paid.`);
  }, [isPaid, data?.orderNumber, data?.id]);

  return (
    <div className="page payment-return">
      <SuccessToast message={toast} onDismiss={dismissToast} />
      <div className={`return-icon${cancelled ? ' cancelled' : ' success'}`}>
        <Icon name={cancelled ? 'alert' : 'check'} size={34} />
      </div>
      <h1>{cancelled ? 'Payment cancelled' : 'Payment Successful'}</h1>
      <p className="muted">
        {cancelled
          ? 'No charge was completed. Your order stays awaiting payment until you finish checkout.'
          : 'Your order has been paid and confirmed. The status below comes from the server.'}
      </p>

      {isPaid && (
        <div className="notice success payment-confirmation" role="status" aria-live="polite">
          <Icon name="check" size={16} />
          <span>
            <strong>Payment confirmed.</strong> The server verified your payment and your receipt is ready below.
          </span>
        </div>
      )}

      <ErrorAlert error={order.error} onRetry={order.reload} />
      {!orderId && <div className="notice">We couldn’t find an order reference in this link.</div>}
      {online && order.loading && <div className="center-pad"><div className="spinner" aria-label="Checking payment status" /></div>}

      {data && (
        <section className="summary-card" aria-label="Payment status">
          <div className="summary-row"><span>Order</span><strong>#{data.orderNumber || data.id}</strong></div>
          <div className="summary-row"><span>Payment</span><StatusBadge status={data.paymentStatus || data.status} /></div>
          <div className="summary-row"><span>Order status</span><StatusBadge status={data.status} /></div>
          {data.total !== undefined && <div className="summary-row"><span>Total</span><strong>{formatPrice(data.total)}</strong></div>}
          {data.createdAt && <div className="summary-row"><span>Placed</span><span>{formatDate(data.createdAt)}</span></div>}
          <button className="button ghost block" onClick={reconcile} disabled={!online}>
            <Icon name="clock" size={16} /> Refresh status from server
          </button>
        </section>
      )}

      <div className="return-actions">
        <Link className="button block" to="/orders">View my orders</Link>
        <Link className="button ghost block" to="/products">Continue shopping</Link>
      </div>
      <p className="muted tiny center">This page never marks an order as paid by itself — only your backend does.</p>
    </div>
  );
}
