import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import StatusBadge from '../components/StatusBadge';
import { ListSkeleton } from '../components/SkeletonLoader';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';
import { listOrders } from '../api/orders';
import { useApi } from '../hooks/useApi';
import { useNetworkStatus } from '../context/NetworkStatusContext';
import { formatDate, formatPrice } from '../utils/currency';

export default function Orders() {
  const { online } = useNetworkStatus();
  const orders = useApi((signal) => listOrders({}, signal), [], { enabled: online });
  const items = orders.data?.data?.items || [];

  return (
    <div className="page orders-page">
      <div className="section-head"><h2>My Order</h2></div>
      <ErrorAlert error={orders.error} onRetry={orders.reload} />
      {orders.loading ? <ListSkeleton count={3} /> : items.length === 0 ? (
        <EmptyState
          icon="package"
          title="No orders yet"
          description="Once you check out, your orders and their live status will appear here."
          action={<Link className="button" to="/products">Shop now</Link>}
        />
      ) : (
        <div className="stack">
          {items.map((order) => (
            <Link to={`/orders/${order.id}`} className="order-card" key={order.id}>
              <div className="order-card-top">
                <span className="order-number">#{order.orderNumber || order.id}</span>
                <StatusBadge status={order.status} />
              </div>
              <p className="muted">{formatDate(order.createdAt)} · {order.items?.length || 0} item(s)</p>
              <div className="order-card-bottom">
                <strong>{formatPrice(order.total || order.grandTotal || 0)}</strong>
                <span className="text-button">View details <Icon name="next" size={14} /></span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
