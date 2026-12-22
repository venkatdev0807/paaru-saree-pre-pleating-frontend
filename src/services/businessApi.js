import api from './api.js';
import { extractArray, extractObject } from '../utils/formatters.js';

export function adaptBusiness(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!raw.id && !raw.business_name && !raw.name && !raw.phone && !raw.whatsapp_number) return null;
  return {
    id: raw.id ?? null,
    businessName: raw.business_name ?? raw.name ?? '',
    description: raw.description ?? '',
    phone: raw.phone ?? '',
    whatsappNumber: raw.whatsapp_number ?? '',
    email: raw.email ?? '',
    address: raw.address ?? '',
    city: raw.city ?? '',
    state: raw.state ?? '',
    pincode: raw.pincode ?? '',
    openingHours: raw.opening_hours ?? '',
    profileImage: raw.profile_image ?? '',
  };
}

function toBusinessPayload(payload) {
  return {
    business_name: payload.businessName?.trim() || '',
    description: payload.description?.trim() || '',
    phone: payload.phone?.trim() || '',
    whatsapp_number: payload.whatsappNumber?.trim() || '',
    email: payload.email?.trim() || '',
    address: payload.address?.trim() || '',
    city: payload.city?.trim() || '',
    state: payload.state?.trim() || '',
    pincode: payload.pincode?.trim() || '',
    opening_hours: payload.openingHours?.trim() || '',
    ...(payload.profileImage !== undefined ? { profile_image: payload.profileImage?.trim() || null } : {}),
  };
}

// Public: GET /api/health
export async function checkHealth() {
  const { data } = await api.get('/api/health');
  return data;
}

// Public: GET /api/business
export async function getBusiness() {
  const { data } = await api.get('/api/business');
  const arr = extractArray(data, 'businesses');
  if (arr.length > 0) return adaptBusiness(arr[0]);
  return adaptBusiness(extractObject(data, 'business'));
}

// Protected: POST /api/business
export async function createBusiness(payload) {
  const { data } = await api.post('/api/business', toBusinessPayload(payload), {
    requiresAuth: true,
  });
  return data;
}

// Protected: PUT /api/business/:id
export async function updateBusiness(id, payload) {
  const { data } = await api.put(`/api/business/${id}`, toBusinessPayload(payload), {
    requiresAuth: true,
  });
  return data;
}
