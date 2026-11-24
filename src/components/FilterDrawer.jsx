import { useEffect, useState } from 'react';
import Icon from './Icon';

/** Thumb-friendly slide-up bottom sheet for catalog filters. */
export default function FilterDrawer({ open, onClose, categories = [], filters, onChange, onReset }) {
  const [visible, setVisible] = useState(open);
  useEffect(() => {
    if (open) setVisible(true);
    else {
      const timer = setTimeout(() => setVisible(false), 220);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [open]);

  if (!visible) return null;

  return (
    <div className={`sheet-backdrop${open ? ' open' : ''}`} onClick={onClose}>
      <section
        className="bottom-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Filter products"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-handle" />
        <div className="sheet-header">
          <h2>Filters</h2>
          <button className="icon-button" onClick={onClose} aria-label="Close filters"><Icon name="close" /></button>
        </div>
        <div className="sheet-content">
          <fieldset>
            <legend>Category</legend>
            <div className="chip-row">
              <button className={`chip${!filters.category ? ' selected' : ''}`} onClick={() => onChange({ category: '' })}>All</button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`chip${filters.category === cat.id ? ' selected' : ''}`}
                  onClick={() => onChange({ category: cat.id })}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Sort by</legend>
            <select
              className="input"
              value={filters.sort}
              onChange={(e) => onChange({ sort: e.target.value })}
              aria-label="Sort products"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="name">Name A–Z</option>
            </select>
          </fieldset>
          <label className="check-row">
            <input type="checkbox" checked={filters.inStock} onChange={(e) => onChange({ inStock: e.target.checked })} />
            In stock only
          </label>
        </div>
        <div className="sheet-actions">
          <button className="button ghost" onClick={onReset}>Reset</button>
          <button className="button" onClick={onClose}>Show results</button>
        </div>
      </section>
    </div>
  );
}
