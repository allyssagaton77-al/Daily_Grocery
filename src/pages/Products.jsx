import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import FilterDrawer from '../components/FilterDrawer';
import { ProductSkeleton } from '../components/SkeletonLoader';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';
import Icon from '../components/Icon';
import { listCategories, listProducts } from '../api/products';
import { useApi } from '../hooks/useApi';
import { useDebounce } from '../hooks/useDebounce';
import { useNetworkStatus } from '../context/NetworkStatusContext';

export default function Products() {
  const [params, setParams] = useSearchParams();
  const { online } = useNetworkStatus();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState(params.get('q') || '');
  const debouncedSearch = useDebounce(search, 350);
  const [filters, setFilters] = useState({
    category: params.get('category') || '',
    sort: params.get('sort') || 'featured',
    inStock: params.get('inStock') === 'true',
  });
  const [page, setPage] = useState(1);

  useEffect(() => {
    const next = new URLSearchParams(params);
    if (debouncedSearch.trim()) next.set('q', debouncedSearch.trim());
    else next.delete('q');
    Object.entries(filters).forEach(([key, value]) => {
      if (value) next.set(key, String(value));
      else next.delete(key);
    });
    setParams(next, { replace: true });
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, filters]);

  const categories = useApi((signal) => listCategories(signal), [], { enabled: online });
  const products = useApi(
    (signal) =>
      listProducts(
        {
          q: debouncedSearch.trim() || undefined,
          category: filters.category || undefined,
          sort: filters.sort,
          inStock: filters.inStock || undefined,
          page,
          limit: 12,
        },
        signal,
      ),
    [debouncedSearch, filters.category, filters.sort, filters.inStock, page],
    { enabled: online },
  );

  const items = products.data?.data || [];
  const meta = products.data?.meta || {};
  const totalPages = Number(meta.totalPages || meta.pages || 1);
  const activeFilters = Object.values(filters).filter(Boolean).length + (debouncedSearch ? 1 : 0);

  return (
    <div className="page">
      <div className="catalog-tools">
        <label className="search-field compact">
          <Icon name="search" size={18} />
          <span className="sr-only">Search products</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search fresh products…"
            maxLength={80}
          />
        </label>
        <button className="filter-button" onClick={() => setDrawerOpen(true)} aria-label="Open filters">
          <Icon name="filter" size={19} />
          {activeFilters > 0 && <span className="badge">{activeFilters}</span>}
        </button>
      </div>

      <div className="section-head">
        <div>
          <h2>All products</h2>
          <p className="muted">{meta.total ? `${meta.total} items found` : 'Fresh picks for your day'}</p>
        </div>
      </div>

      <ErrorAlert error={products.error} onRetry={products.reload} />
      {!online && <div className="notice"><Icon name="offline" size={16} /> Showing cached catalog. New results need a connection.</div>}

      {products.loading ? (
        <ProductSkeleton count={6} />
      ) : items.length === 0 ? (
        <EmptyState
          icon="search"
          title="No products found"
          description="Try a different search or clear your filters."
          action={<button className="button" onClick={() => { setSearch(''); setFilters({ category: '', sort: 'featured', inStock: false }); }}>Clear filters</button>}
        />
      ) : (
        <>
          <div className="product-grid">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          {totalPages > 1 && (
            <div className="pagination">
              <button className="button ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
              <span>Page {page} of {totalPages}</span>
              <button className="button ghost" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          )}
        </>
      )}

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        categories={categories.data?.data || []}
        filters={filters}
        onChange={(partial) => setFilters((prev) => ({ ...prev, ...partial }))}
        onReset={() => { setFilters({ category: '', sort: 'featured', inStock: false }); setSearch(''); }}
      />
    </div>
  );
}
