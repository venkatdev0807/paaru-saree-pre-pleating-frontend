export function formatCurrency(amount) {
  if (amount === null || amount === undefined || amount === '') return 'Price on request';
  const num = Number(amount);
  if (Number.isNaN(num)) return String(amount);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatPhoneDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

export function formatFullAddress(business) {
  if (!business) return '';
  return [business.address, business.city, business.state, business.pincode]
    .map((part) => (part ? String(part).trim() : ''))
    .filter(Boolean)
    .join(', ');
}

export function extractArray(payload, preferredKey) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return [];
  if (preferredKey && Array.isArray(payload[preferredKey])) return payload[preferredKey];
  if (Array.isArray(payload.data)) return payload.data;

  const knownKeys = [
    'services',
    'posts',
    'reviews',
    'inquiries',
    'conversations',
    'messages',
    'businesses',
    'items',
    'results',
  ];
  for (const key of knownKeys) {
    if (Array.isArray(payload[key])) return payload[key];
  }

  if (payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
    return extractArray(payload.data, preferredKey);
  }

  const firstArray = Object.values(payload).find((value) => Array.isArray(value));
  return firstArray || [];
}

export function extractObject(payload, preferredKey) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  if (preferredKey && Object.prototype.hasOwnProperty.call(payload, preferredKey)) {
    const val = payload[preferredKey];
    if (val === null) return null;
    if (typeof val === 'object' && !Array.isArray(val)) return val;
  }
  if (payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
    return payload.data;
  }

  const knownKeys = ['business', 'admin', 'service', 'post', 'review', 'inquiry', 'conversation', 'profile', 'user'];
  for (const key of knownKeys) {
    if (payload[key] && typeof payload[key] === 'object' && !Array.isArray(payload[key])) {
      return payload[key];
    }
  }
  return payload;
}

export function truncateText(text, maxLength = 120) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trim()}…`;
}

export function getStatusLabel(status) {
  if (!status) return 'Unknown';
  const s = String(status).toLowerCase();
  const map = {
    new: 'New',
    pending: 'Pending',
    contacted: 'Contacted',
    completed: 'Completed',
    cancelled: 'Cancelled',
    approved: 'Approved',
    rejected: 'Rejected',
    active: 'Active',
    inactive: 'Inactive',
    published: 'Published',
    unpublished: 'Unpublished',
    open: 'Open',
    closed: 'Closed',
  };
  return map[s] || status.charAt(0).toUpperCase() + status.slice(1);
}
