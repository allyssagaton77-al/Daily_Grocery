import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import ProductCard from '../components/ProductCard';
import { ProductSkeleton } from '../components/SkeletonLoader';
import ErrorAlert from '../components/ErrorAlert';
import { listCategories, listProducts } from '../api/products';
import { useApi } from '../hooks/useApi';
import { useDebounce } from '../hooks/useDebounce';
import { useNetworkStatus } from '../context/NetworkStatusContext';
import { CACHE_KEYS, readCache, writeCache } from '../utils/cache';

export default function Home() {
  const navigate = useNavigate();
  const { online } = useNetworkStatus();
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 350);
  const [recent, setRecent] = useState(() => readCache(CACHE_KEYS.recentSearches, []));

  const products = useApi((signal) => listProducts({ featured: true, limit: 8 }, signal), [], {
    enabled: online,
  });
  const categories = useApi((signal) => listCategories(signal), [], { enabled: online });

  useEffect(() => {
    const term = debounced.trim();
    if (!term) return;
    setRecent((prev) => {
      const next = [term, ...prev.filter((item) => item.toLowerCase() !== term.toLowerCase())].slice(0, 6);
      writeCache(CACHE_KEYS.recentSearches, next);
      return next;
    });
  }, [debounced]);

  const search = (event) => {
    event.preventDefault();
    if (query.trim()) navigate(`/products?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-copy">
          <span className="pill"><Icon name="leaf" size={14} /> DAILY GROCERY</span>
          <h1>ALL YOUR<br />FAVOURITES</h1>
          <p>Fresh picks and daily essentials, delivered to your door.</p>
          <form className="search-field" onSubmit={search} role="search">
            <Icon name="search" size={19} />
            <label className="sr-only" htmlFor="home-search">Search products</label>
            <input
              id="home-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search apples, milk, vegetables…"
              maxLength={80}
            />
            <button type="submit" aria-label="Search"><Icon name="next" size={18} /></button>
          </form>
          {recent.length > 0 && (
            <div className="recent-row">
              <span className="muted">Recently searched:</span>
              {recent.map((term) => (
                <button key={term} className="text-button" onClick={() => navigate(`/products?q=${encodeURIComponent(term)}`)}>
                  {term}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-emoji">🥑</span>
          <span className="hero-emoji small">🍊</span>
          <span className="hero-emoji tiny">🍓</span>
        </div>
      </section>

      <section className="section" aria-labelledby="categories-heading">
        <div className="section-head">
          <h2 id="categories-heading">Food Choices</h2>
          <Link to="/products" className="text-button">See all <Icon name="next" size={14} /></Link>
        </div>
        {!online ? (
          <p className="muted">Categories are available when you're back online.</p>
        ) : (
          <div className="category-strip">
            {(categories.data?.data || []).map((cat) => (
              <Link key={cat.id} to={`/products?category=${cat.id}`} className="category-tile">
                <span className="category-icon"><Icon name={cat.icon || 'leaf'} size={24} /></span>
                <span>{cat.name}</span>
              </Link>
            ))}
            {categories.loading && <div className="skeleton category-tile" />}
          </div>
        )}
      </section>

      <section className="section" aria-labelledby="featured-heading">
        <div className="section-head">
          <h2 id="featured-heading">All your favourites</h2>
          <Link to="/products" className="text-button">View all <Icon name="next" size={14} /></Link>
        </div>
        <ErrorAlert error={products.error} onRetry={products.reload} />
        {products.loading ? (
          <ProductSkeleton count={4} />
        ) : (
          <div className="product-grid">
            {(products.data?.data || []).map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
        {!products.loading && (products.data?.data || []).length === 0 && (
          <p className="muted">No featured items right now — check the full catalog.</p>
        )}
      </section>

      <section className="promo-grid">
        <Link to="/ai-assistant" className="promo-card ai-promo">
          <Icon name="sparkles" size={26} />
          <div>
            <strong>Not sure what to buy?</strong>
            <span>Ask the AI assistant — grounded in real stock.</span>
          </div>
          <Icon name="next" size={18} />
        </Link>
        <div className="promo-card pay-promo">
          <Icon name="card" size={26} />
          <div>
            <strong>Easy, secure checkout</strong>
            <span>Maya &amp; PayMongo sandbox supported.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
