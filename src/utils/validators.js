export const validators = {
  email: (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
      ? ''
      : 'Enter a valid email address.',
  password: (value) =>
    String(value || '').length >= 8 ? '' : 'Password must be at least 8 characters.',
  name: (value) =>
    String(value || '').trim().length >= 2 ? '' : 'Enter your full name.',
  required: (label) => (value) =>
    String(value ?? '').trim() ? '' : `${label} is required.`,
  phone: (value) =>
    /^(?:\+63|0)?9\d{9}$/.test(String(value || '').replace(/[\s-]/g, ''))
      ? ''
      : 'Enter a valid Philippine mobile number.',
  coupon: (value) =>
    /^[A-Za-z0-9_-]{3,24}$/.test(String(value || '').trim())
      ? ''
      : 'Enter a valid coupon code.',
};

export function validateFields(values, rules) {
  const errors = {};
  for (const [field, rule] of Object.entries(rules)) {
    const message = rule(values[field], values);
    if (message) errors[field] = message;
  }
  return errors;
}
