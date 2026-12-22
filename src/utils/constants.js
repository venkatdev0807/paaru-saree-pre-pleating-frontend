export const BRAND_FALLBACK = {
  name: "Paaru's Saree Pre-Pleating",
  tagline: 'Drape It, Flaunt It, Follow It.',
};

export const INQUIRY_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const REVIEW_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

export const CONVERSATION_STATUSES = [
  { value: 'open', label: 'Open' },
  { value: 'closed', label: 'Closed' },
];

export const TOKEN_STORAGE_KEY = 'adminToken';
export const ADMIN_USER_STORAGE_KEY = 'paaru_admin_profile';
export const CUSTOMER_CHAT_STORAGE_KEY = 'paaru_customer_chat_session';

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const MAX_IMAGE_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_MEDIA_TYPES = [
  ...ALLOWED_IMAGE_TYPES,
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

export const MAX_MEDIA_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
