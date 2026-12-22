import api from '../../../services/api.js';
import { extractArray } from '../../../utils/formatters.js';

/**
 * Services API
 * - GET    /api/services     (Public — active services)
 * - POST   /api/services     (Protected — JSON)
 * - PUT    /api/services/:id (Protected — JSON)
 * - DELETE /api/services/:id (Protected)
 *
 * Note: The backend accepts `image` as a URL/JSON field (no separate image upload endpoint).
 */

export function adaptService(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: raw.id,
    serviceName: raw.service_name ?? '',
    description: raw.description ?? '',
    price: raw.price ?? null,
    duration: raw.duration ?? '',
    image: raw.image ?? '',
    isActive: raw.is_active === undefined ? true : Boolean(Number(raw.is_active)),
    createdAt: raw.created_at ?? null,
  };
}

function toServicePayload(payload, includeActive = false) {
  const body = {
    service_name: payload.serviceName?.trim() || '',
    description: payload.description?.trim() || '',
    price: payload.price === '' || payload.price === null || payload.price === undefined ? 0 : Number(payload.price),
    duration: payload.duration?.trim() || '',
    image: payload.image?.trim() || null,
  };
  if (includeActive) {
    body.is_active = Boolean(payload.isActive);
  }
  return body;
}

// Public: GET /api/services
export async function getServices() {
  const { data } = await api.get('/api/services');
  return extractArray(data, 'services').map(adaptService).filter(Boolean);
}

// Protected: GET /api/services/:id? (falls back cleanly to list lookup since backend spec lists GET /api/services)
export async function getServiceById(id) {
  const all = await getServices();
  return all.find((item) => String(item.id) === String(id)) || null;
}

// Protected: POST /api/services
export async function createService(payload) {
  const { data } = await api.post('/api/services', toServicePayload(payload, false), {
    requiresAuth: true,
  });
  return data;
}

// Protected: PUT /api/services/:id
export async function updateService(id, payload) {
  const { data } = await api.put(`/api/services/${id}`, toServicePayload(payload, true), {
    requiresAuth: true,
  });
  return data;
}

// Protected: DELETE /api/services/:id
export async function deleteService(id) {
  const { data } = await api.delete(`/api/services/${id}`, {
    requiresAuth: true,
  });
  return data;
}
