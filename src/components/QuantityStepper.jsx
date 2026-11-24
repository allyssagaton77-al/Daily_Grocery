import Icon from './Icon';

export default function QuantityStepper({ value, onChange, min = 1, max = 9999, label = 'Quantity' }) {
  const set = (next) => onChange(Math.min(max, Math.max(min, next)));
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button onClick={() => set(Number(value) - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <Icon name="minus" size={16} />
      </button>
      <output aria-live="polite">{value}</output>
      <button onClick={() => set(Number(value) + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}
