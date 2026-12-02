import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import StatusBadge from '../components/StatusBadge';
import ErrorAlert from '../components/ErrorAlert';
import { ListSkeleton } from '../components/SkeletonLoader';
import { adjustStock, adminDashboard, adminOrders, adminProducts, saveProduct, updateOrderStatus } from '../api/admin';
import { useApi } from '../hooks/useApi';
import { useNetworkStatus } from '../context/NetworkStatusContext';
import { formatDate, formatPrice } from '../utils/currency';

const EMPTY = { name: '', price: '', stock: '', unit: 'pcs', description: '', categoryId: '' };
const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered'];
const AUTO_REFRESH_MS = 10000;

export default function Admin() {
  const { online } = useNetworkStatus();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const tab = pathname === '/admin/orders' ? 'orders' : pathname === '/admin/products' ? 'products' : 'dashboard';
  const setTab = (next) => navigate(next === 'dashboard' ? '/admin' : `/admin/${next}`);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [stockEdits, setStockEdits] = useState({});
  const dashboard = useApi((signal) => adminDashboard(signal), [], { enabled: online });
  const products = useApi((signal) => adminProducts(signal), [], { enabled: online });
  const orders = useApi((signal) => adminOrders(signal), [], { enabled: online });

  // A customer's completed checkout appears here without reloading the page.
  useEffect(() => {
    if (!online || tab !== 'orders') return undefined;
    const timer = setInterval(() => orders.reload({ silent: true }), AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  }, [online, tab, orders.reload]);

  const orderList = orders.data?.data?.items || orders.data?.data || [];
  const stats = useMemo(() => {
    const d = dashboard.data?.data;
    if (d) return { paid: d.paidOrders || 0, awaiting: d.pendingOrders || 0, revenue: d.grossSales || 0 };
    const paid = orderList.filter((o) => o.paymentStatus === 'paid' || o.status === 'paid');
    return {
      paid: paid.length,
      awaiting: orderList.length - paid.length,
      revenue: paid.reduce((sum, o) => sum + Number(o.total || 0), 0),
    };
  }, [dashboard.data, orderList]);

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
      dashboard.reload();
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
      dashboard.reload();
    } catch (err) {
      setActionError(err);
    }
  };

  const submitStock = async (productId) => {
    const edit = stockEdits[productId] || {};
    const delta = Number(edit.delta);
    const reason = String(edit.reason || '').trim();
    if (!Number.isFinite(delta) || delta === 0 || !reason) {
      setActionError({ message: 'Enter a non-zero stock change and reason.' });
      return;
    }
    setActionError(null);
    try {
      await adjustStock(productId, { delta, reason });
      setStockEdits((prev) => ({ ...prev, [productId]: { delta: '', reason: '' } }));
      products.reload();
      dashboard.reload();
    } catch (err) {
      setActionError(err);
    }
  };

  return (
    <div className="page admin-page">
      <div className="section-head"><div><span className="eyebrow">Store manager</span><h1>Daily Grocery admin</h1></div></div>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'dashboard'} className={tab === 'dashboard' ? 'active' : ''} onClick={() => setTab('dashboard')}>Dashboard</button>
        <button role="tab" aria-selected={tab === 'orders'} className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>Live orders</button>
        <button role="tab" aria-selected={tab === 'products'} className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>Products</button>
      </div>
      <ErrorAlert error={actionError} />

      {tab === 'dashboard' && (
        <section className="section" aria-labelledby="dashboard-heading">
          <h2 id="dashboard-heading">Sales &amp; inventory</h2>
          <ErrorAlert error={dashboard.error} onRetry={dashboard.reload} />
          {dashboard.loading ? <ListSkeleton /> : (
            <>
              <div className="admin-summary" aria-label="Dashboard summary">
                <div className="admin-stat"><span>Paid orders</span><strong>{stats.paid}</strong></div>
                <div className="admin-stat"><span>Pending orders</span><strong>{stats.awaiting}</strong></div>
                <div className="admin-stat"><span>Gross sales</span><strong>{formatPrice(stats.revenue)}</strong></div>
              </div>
              <div className="admin-dashboard-grid">
                <div className="admin-dashboard-column">
                  <h3>Low stock</h3>
                  <div className="stack">
                    {(dashboard.data?.data?.lowStock || []).map((item) => (
                      <div className="admin-row" key={item.id}>
                        <div><strong>{item.name}</strong><span className="muted">Stock: {item.stock}</span></div>
                        <StatusBadge status={item.stock <= 0 ? 'cancelled' : 'pending'} />
                      </div>
                    ))}
                    {!(dashboard.data?.data?.lowStock || []).length && <p className="muted">No low-stock items.</p>}
                  </div>
                </div>

                <div className="admin-dashboard-column">
                  <h3>Recent purchases</h3>
                  <div className="stack">
                    {orderList.slice(0, 5).map((o) => (
                      <div className="admin-row column" key={`recent-${o.id}`}>
                        <div className="order-card-top">
                          <div>
                            <strong>{o.shipping?.fullName || 'Customer'}</strong>
                            <span className="muted">{o.shipping?.email || 'No email'} · {formatDate(o.createdAt)}</span>
                          </div>
                          <strong>{formatPrice(o.total || 0)}</strong>
                        </div>
                        <div className="order-items">
                          {(o.items || []).map((item) => (
                            <div className="order-item" key={`recent-${o.id}-${item.id || item.productId}`}>
                              <span>{item.quantity}× {item.name}</span>
                              <strong>{formatPrice(item.lineTotal)}</strong>
                            </div>
                          ))}
                          {!o.items?.length && <span className="muted">No item details</span>}
                        </div>
                      </div>
                    ))}
                    {!orderList.length && <p className="muted">No purchases yet.</p>}
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {tab === 'products' && (
        <div className="admin-products-layout">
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
            <h2 id="product-list-heading">Catalog / Stock</h2>
            <ErrorAlert error={products.error} onRetry={products.reload} />
            {products.loading ? <ListSkeleton /> : (
              <div className="stack admin-catalog-list">
                {(products.data?.data || []).map((p) => {
                  const edit = stockEdits[p.id] || { delta: '', reason: '' };
                  return (
                    <div className="admin-row column" key={p.id}>
                      <div className="order-card-top"><div><strong>{p.name}</strong><span className="muted">Stock: {p.stock ?? '—'} · {formatPrice(p.price)}</span></div></div>
                      <div className="form-grid">
                        <div className="field"><label htmlFor={`delta-${p.id}`}>Stock delta</label><input id={`delta-${p.id}`} className="input" type="number" value={edit.delta} onChange={(e) => setStockEdits((prev) => ({ ...prev, [p.id]: { ...edit, delta: e.target.value } }))} placeholder="+10 or -2" /></div>
                        <div className="field"><label htmlFor={`reason-${p.id}`}>Reason</label><input id={`reason-${p.id}`} className="input" value={edit.reason} onChange={(e) => setStockEdits((prev) => ({ ...prev, [p.id]: { ...edit, reason: e.target.value } }))} placeholder="Restock / correction" /></div>
                        <div className="field full"><button type="button" className="button ghost" disabled={!online} onClick={() => submitStock(p.id)}>Apply stock change</button></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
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
            <div className="stack admin-orders-list">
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

                  <div className="buyer-card">
                    <div className="buyer-card-head"><Icon name="user" size={15} /><strong>Buyer</strong></div>
                    <p className="buyer-name">{o.shipping?.fullName || 'Customer'}</p>
                    <p className="buyer-contact">
                      {o.shipping?.email ? <a href={`mailto:${o.shipping.email}`}>{o.shipping.email}</a> : 'No email'}
                      {o.shipping?.phone ? <> · <a href={`tel:${o.shipping.phone}`}>{o.shipping.phone}</a></> : null}
                    </p>
                    {o.shipping?.addressLine1 && (
                      <p className="muted">
                        Deliver to: {[o.shipping.addressLine1, o.shipping.city, o.shipping.postalCode].filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="admin-label">Products bought</div>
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
