const CARD_KEYS = ['card-1', 'card-2', 'card-3', 'card-4', 'card-5', 'card-6', 'card-7', 'card-8'];
const ROW_KEYS = ['row-1', 'row-2', 'row-3', 'row-4', 'row-5', 'row-6'];

export function ProductSkeleton({ count = 4 }) {
  return (
    <div className="product-grid" aria-hidden="true">
      {CARD_KEYS.slice(0, count).map((key) => (
        <div className="skeleton-card" key={key}>
          <div className="skeleton skeleton-image" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line short" />
          <div className="skeleton skeleton-line short" />
          <div className="skeleton skeleton-button" />
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ count = 3 }) {
  return (
    <div className="stack" aria-hidden="true">
      {ROW_KEYS.slice(0, count).map((key) => (
        <div className="skeleton-list-row" key={key}>
          <div className="skeleton skeleton-avatar" />
          <div className="grow">
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line" />
          </div>
        </div>
      ))}
    </div>
  );
}
