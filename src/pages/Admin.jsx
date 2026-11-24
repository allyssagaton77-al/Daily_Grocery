import { useState } from 'react';
import Icon from '../components/Icon';
import StatusBadge from '../components/StatusBadge';
import ErrorAlert from '../components/ErrorAlert';
import { ListSkeleton } from '../components/SkeletonLoader';
import { adminOrders, adminProducts, saveProduct, updateOrderStatus } from '../api/admin';
import { useApi } from '../hooks/useApi';
import { useNetworkStatus } from '../context/NetworkStatusContext';
import { formatPrice } from '../utils/currency';

const EMPTY = { name: '', price: '', stock: '', unit: 'pcs', description: '', categoryId: '' };
const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered'];

export default function Admin() {
  const { online } = useNetworkStatus();
  const [tab, setTab] = useState('products');
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState(null);
  const products = useApi((signal) => adminProducts(signal), [], { enabled: online });
  const orders = useApi((signal) => adminOrders(signal), [], { enabled: online });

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
        <button role="tab" aria-selected={tab === 'products'} className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>Products</button>
        <button role="tab" aria-selected={tab === 'orders'} className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>Orders</button>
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
          <h2 id="admin-orders-heading">Recent orders</h2>
          <ErrorAlert error={orders.error} onRetry={orders.reload} />
          {orders.loading ? <ListSkeleton /> : (
            <div className="stack">
              {(orders.data?.data || []).map((o) => (
                <div className="admin-row column" key={o.id}>
                  <div className="order-card-top"><strong>#{o.orderNumber || o.id}</strong><StatusBadge status={o.status} /></div>
                  <span className="muted">{formatPrice(o.total || 0)} · {o.paymentProvider || '—'}</span>
                  <div className="chip-row wrap">
                    {STATUSES.map((status) => (
                      <button key={status} className={`chip${o.status === status ? ' selected' : ''}`} onClick={() => changeStatus(o.id, status)}>{status}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      <p className="muted tiny center"><Icon name="lock" size={13} /> Admin actions go through protected /api/v1/admin routes.</p>
    </div>
  );
}
