import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import QuantityStepper from '../components/QuantityStepper';
import ProductCard from '../components/ProductCard';
import { ProductSkeleton, ListSkeleton } from '../components/SkeletonLoader';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';
import { getProduct, getProductReviews, getRelatedProducts } from '../api/products';
import { useApi } from '../hooks/useApi';
import { useCart } from '../context/CartContext';
import { useNetworkStatus } from '../context/NetworkStatusContext';
import { formatPrice } from '../utils/currency';

export default function ProductDetail() {
  const { id } = useParams();
  const { online } = useNetworkStatus();
  const { addItem, error: cartError } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const product = useApi((signal) => getProduct(id, signal), [id], { enabled: online });
  const related = useApi((signal) => getRelatedProducts(id, signal), [id], { enabled: online });
  const reviews = useApi((signal) => getProductReviews(id, signal), [id], { enabled: online });
  const item = product.data?.data;

  const handleAdd = async () => {
    try {
      await addItem(item, quantity);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } catch {
      // CartContext surfaces the conflict inline.
    }
  };

  if (product.loading) return <div className="page"><ProductSkeleton count={1} /><ListSkeleton count={2} /></div>;
  if (product.error || !item) {
    return (
      <div className="page">
        <ErrorAlert error={product.error} onRetry={product.reload} />
        {!product.error && <EmptyState icon="alert" title="Product not found" action={<Link className="button" to="/products">Back to shop</Link>} />}
      </div>
    );
  }

  const image = item.image || item.imageUrl || '/icons/icon-192.png';

  return (
    <div className="page product-detail">
      <div className="detail-layout">
        <div className="detail-media">
          <img src={image} alt={item.name} width="600" height="600" />
          {item.compareAtPrice && <span className="sale-tag">SALE</span>}
        </div>

        <div className="detail-info">
          <div className="detail-heading">
            <span className="eyebrow">{item.category?.name || item.category || 'Fresh pick'}</span>
            <h1>{item.name}</h1>
            {item.rating && <span className="rating"><Icon name="star" size={14} filled /> {item.rating} ({reviews.data?.data?.length || 0} reviews)</span>}
          </div>

          <div className="detail-price-row">
            <strong>{formatPrice(item.price)}</strong>
            {item.unit && <span className="muted">per {item.unit}</span>}
          </div>

          <p className="detail-description">{item.description || 'Hand-picked for freshness and delivered straight to your door.'}</p>

          {item.tags?.length > 0 && (
            <div className="chip-row">
              {item.tags.map((tag) => <span className="chip static" key={tag}>{tag}</span>)}
            </div>
          )}

          <ErrorAlert error={cartError} />

          <div className="sticky-action">
            <div>
              <span className="muted">Total</span>
              <strong>{formatPrice((Number(item.price) || 0) * quantity)}</strong>
            </div>
            <QuantityStepper value={quantity} onChange={setQuantity} />
            <button className="button" onClick={handleAdd}>
              <Icon name={added ? 'check' : 'cart'} size={18} /> {added ? 'Added!' : 'Add to cart'}
            </button>
          </div>
        </div>
      </div>

      <section className="section" aria-labelledby="reviews-heading">
        <h2 id="reviews-heading">Product reviews</h2>
        {reviews.loading ? <ListSkeleton count={2} /> : (reviews.data?.data || []).length === 0 ? (
          <p className="muted">No reviews yet. Be the first after your delivery!</p>
        ) : (
          <div className="stack">
            {reviews.data.data.map((review) => (
              <article className="review" key={review.id}>
                <div className="review-top"><strong>{review.author || 'Verified buyer'}</strong><span className="rating"><Icon name="star" size={12} filled /> {review.rating || 5}</span></div>
                <p>{review.body || review.comment}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section" aria-labelledby="related-heading">
        <h2 id="related-heading">Similar products</h2>
        {related.loading ? <ProductSkeleton count={2} /> : (
          <div className="product-grid">
            {(related.data?.data || []).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>
    </div>
  );
}
