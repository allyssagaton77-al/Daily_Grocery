import Icon from './Icon';

export default function EmptyState({ icon = 'bag', title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-illustration"><Icon name={icon} size={38} /></div>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
