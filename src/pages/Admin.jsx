import { useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon';
import StatusBadge from '../components/StatusBadge';
import ErrorAlert from '../components/ErrorAlert';
import { ListSkeleton } from '../components/SkeletonLoader';
import { adminOrders, adminProducts, saveProduct, updateOrderStatus } from '../api/admin';
import { useApi } from '../hooks/useApi';
import { useNetworkStatus } from '../context/NetworkStatusContext';
import { formatDate, formatPrice } from '../utils/currency';

const EMPTY = { name: '', price: '', stock: '', unit: 'pcs', description: '', categoryId: '' };
const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered'];
const AUTO_REFRESH_MS = 10000;

export default function Admin() {
  const { online } = useNetworkStatus();
  const [tab, setTab] = useState('orders');
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState(null);
  const products = useApi((signal) => adminProducts(signal), [], { enabled: online });
  const orders = useApi((signal) => adminOrders(signal), [], { enabled: online });

  // A customer's completed checkout appears here without reloading the page.
  useEffect(() => {
    if (!online || tab !== 'orders') return undefined;
    const timer = setInterval(() => orders.reload({ silent: true }), AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  }, [online, tab, orders.reload]);

  const orderList = orders.data?.data || [];
  const stats = useMemo(() => {
    const paid = orderList.filter((o) => o.paymentStatus === 'paid' || o.status === 'paid');
    return {
      paid: paid.length,
      awaiting: orderList.length - paid.length,
      revenue: paid.reduce((sum, o) => sum + Number(o.total || 0), 0),
    };
  }, [orderList]);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setActionError(null);
    try {
      await saveProduct({
        name: form.name.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        unit: form.unit.trim(),
        description: form.description.trim(),
        categoryId: form.categoryId || undefined,
      });
      setForm(EMPTY);
      products.reload();
    } catch (err) {
      setActionError(err);
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      orders.reload();
    } catch (err) {
      setActionError(err);
    }
  };

  return (
    <div className="page admin-page">
      <div className="section-head"><div><span className="eyebrow">Store manager</span><h1>Daily Grocery admin</h1></div></div>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'orders'} className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>Live orders</button>
        <button role="tab" aria-selected={tab === 'products'} className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>Products</button>
      </div>
      <ErrorAlert error={actionError} />

      {tab === 'products' && (
        <>
          <section className="section" aria-labelledby="add-product-heading">
            <h2 id="add-product-heading">Add a product</h2>
            <form className="form-grid" onSubmit={save}>
              <div className="field full"><label htmlFor="p-name">Name</label><input id="p-name" className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="field"><label htmlFor="p-price">Price</label><input id="p-price" className="input" type="number" min="0" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
              <div className="field"><label htmlFor="p-stock">Stock</label><input id="p-stock" className="input" type="number" min="0" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
              <div className="field"><label htmlFor="p-unit">Unit</label><input id="p-unit" className="input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
              <div className="field"><label htmlFor="p-category">Category ID</label><input id="p-category" className="input" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} /></div>
              <div className="field full"><label htmlFor="p-desc">Description</label><textarea id="p-desc" className="input" rows="2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="field full"><button className="button block" disabled={saving || !online}>{saving ? 'Saving…' : 'Save product'}</button></div>
            </form>
          </section>
          <section className="section" aria-labelledby="product-list-heading">
            <h2 id="product-list-heading">Catalog</h2>
            <ErrorAlert error={products.error} onRetry={products.reload} />
            {products.loading ? <ListSkeleton /> : (
              <div className="stack">
                {(products.data?.data || []).map((p) => (
                  <div className="admin-row" key={p.id}>
                    <div><strong>{p.name}</strong><span className="muted">Stock: {p.stock ?? '—'}</span></div>
                    <strong>{formatPrice(p.price)}</strong>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {tab === 'orders' && (
        <section className="section" aria-labelledby="admin-orders-heading">
          <div className="admin-live-head">
            <div>
              <h2 id="admin-orders-heading">Live orders</h2>
              <p className="muted tiny">Auto-refreshes every 10 seconds while you are online.</p>
            </div>
            <button className="button ghost" onClick={() => orders.reload()} disabled={!online}>
              <Icon name="clock" size={15} /> Refresh
            </button>
          </div>

          <div className="admin-summary" aria-label="Order summary">
            <div className="admin-stat"><span>Paid orders</span><strong>{stats.paid}</strong></div>
            <div className="admin-stat"><span>Awaiting payment</span><strong>{stats.awaiting}</strong></div>
            <div className="admin-stat"><span>Total paid</span><strong>{formatPrice(stats.revenue)}</strong></div>
          </div>

          <ErrorAlert error={orders.error} onRetry={orders.reload} />
          {orders.loading ? <ListSkeleton /> : (
            <div className="stack">
              {orderList.map((o) => (
                <article className="admin-row column" key={o.id}>
                  <div className="order-card-top">
                    <div>
                      <strong>#{o.orderNumber || o.id}</strong>
                      <span className="muted">{formatDate(o.createdAt)}</span>
                    </div>
                    <div className="badge-stack">
                      <StatusBadge status={o.paymentStatus || o.status} />
                      <StatusBadge status={o.status} />
                    </div>
                  </div>

                  <div className="customer-line">
                    <Icon name="user" size={14} />
                    <span>{o.shipping?.fullName || 'Customer'} · {o.shipping?.email || '—'} · {o.shipping?.phone || '—'}</span>
                  </div>

                  <div className="order-items">
                    {(o.items || []).map((item) => (
                      <div className="order-item" key={item.id || `${o.id}-${item.productId}`}>
                        <span>{item.quantity}× {item.name}</span>
                        <strong>{formatPrice(item.lineTotal)}</strong>
                      </div>
                    ))}
                    {!o.items?.length && <span className="muted">No item details</span>}
                  </div>

                  <div className="order-total">
                    <span className="muted">Order total · {o.paymentProvider || '—'}</span>
                    <strong>{formatPrice(o.total || 0)}</strong>
                  </div>

                  <div className="chip-row wrap" aria-label={`Update status for order ${o.orderNumber || o.id}`}>
                    {STATUSES.map((status) => (
                      <button key={status} className={`chip${o.status === status ? ' selected' : ''}`} onClick={() => changeStatus(o.id, status)}>{status}</button>
                    ))}
                  </div>
                </article>
              ))}
              {!orderList.length && <div className="notice">No orders yet. New purchases will appear here automatically.</div>}
            </div>
          )}
        </section>
      )}
      <p className="muted tiny center"><Icon name="lock" size={13} /> Admin actions go through protected /api/v1/admin routes.</p>
    </div>
  );
}
