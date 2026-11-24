import { Link } from 'react-router-dom';
import Icon from './Icon';
import { formatPrice } from '../utils/currency';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const image = product.image || product.imageUrl || '/icons/icon-192.png';

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-media" aria-label={`View ${product.name}`}>
        <img src={image} alt={product.name} loading="lazy" width="300" height="300" />
        {product.compareAtPrice && <span className="sale-tag">SALE</span>}
      </Link>
      <div className="product-body">
        <span className="eyebrow">{product.category?.name || product.category || 'Fresh'}</span>
        <Link to={`/products/${product.id}`} className="product-name">{product.name}</Link>
        <div className="product-meta">
          <strong>{formatPrice(product.price)}</strong>
          {product.unit && <span className="muted">/ {product.unit}</span>}
          {product.rating && (
            <span className="rating"><Icon name="star" size={12} filled /> {product.rating}</span>
          )}
        </div>
        <button
          className="add-button"
          onClick={() => addItem(product, 1)}
          aria-label={`Add ${product.name} to cart`}
        >
          <Icon name="plus" size={16} /> Add
        </button>
      </div>
    </article>
  );
}
