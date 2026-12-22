import api, { getStoredToken } from '../../../services/api.js';
import { extractObject } from '../../../utils/formatters.js';

/**
 * Admin Authentication Service
 * - POST /api/admin/register (restricted setup flow)
 * - POST /api/admin/login
 * - GET  /api/admin/profile (JWT protected)
 */

export async function registerAdmin({ name, email, password }) {
  const { data } = await api.post('/api/admin/register', {
    name: name.trim(),
    email: email.trim(),
    password,
  });
  return data;
}

export async function loginAdmin({ email, password }) {
  const { data } = await api.post('/api/admin/login', {
    email: email.trim(),
    password,
  });
  return {
    success: Boolean(data?.success ?? data?.token),
    message: data?.message || '',
    token: data?.token || null,
    admin: data?.admin || null,
  };
}

export async function getAdminProfile() {
  const { data } = await api.get('/api/admin/profile', {
    requiresAuth: true,
  });
  const obj = extractObject(data, 'admin') || {};
  return obj.admin || obj;
}

export function isAuthenticated() {
  return Boolean(getStoredToken());
}
