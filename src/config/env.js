const DEFAULT_BACKEND_URL = 'https://paaru-saree-pre-pleating-backend.onrender.com';

function normalizeBackendBaseUrl(rawUrl) {
  const cleaned = String(rawUrl || DEFAULT_BACKEND_URL).trim().replace(/\/+$/, '');
  return cleaned.replace(/\/api$/i, '');
}

export const ENV = {
  API_BASE_URL: normalizeBackendBaseUrl(import.meta.env.VITE_API_BASE_URL || DEFAULT_BACKEND_URL),
  WHATSAPP_NUMBER: (import.meta.env.VITE_WHATSAPP_NUMBER || '917842201307').replace(/\D/g, ''),
};

export function resolveMediaUrl(url) {
  if (!url) return '';
  const value = String(url).trim();
  if (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('data:') ||
    value.startsWith('blob:') ||
    value.startsWith('/assets/') ||
    value.startsWith('/src/assets/')
  ) {
    return value;
  }
  const path = value.startsWith('/') ? value : `/${value}`;
  return `${ENV.API_BASE_URL}${path}`;
}
