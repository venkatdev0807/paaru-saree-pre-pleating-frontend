import axios from 'axios';
import { ENV } from '../config/env.js';
import { TOKEN_STORAGE_KEY } from '../utils/constants.js';

/**
 * Centralized Axios client for Paaru's Saree Pre-Pleating.
 * Base URL points to the deployed Render backend via VITE_API_BASE_URL.
 *
 * Authentication rules:
 *   - Protected admin endpoints pass `{ requiresAuth: true }` so the JWT
 *     Bearer header is attached ONLY to admin calls, never public routes.
 *   - 401/403 on protected calls dispatches AUTH_EXPIRED_EVENT / AUTH_FORBIDDEN_EVENT
 *     so AuthContext clears invalid sessions and redirects to /admin/login.
 */

export const AUTH_EXPIRED_EVENT = 'paaru:auth-expired';
export const AUTH_FORBIDDEN_EVENT = 'paaru:auth-forbidden';

export const api = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 30000, // Render free tier cold starts can take a few seconds
  headers: {
    Accept: 'application/json',
  },
});

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage issues in restricted browsers
  }
}

api.interceptors.request.use(
  (config) => {
    const nextConfig = config;
    nextConfig.headers = nextConfig.headers || {};

    if (nextConfig.requiresAuth) {
      const token = getStoredToken();
      if (token) {
        nextConfig.headers.Authorization = `Bearer ${token}`;
      }
    }

    // Allow the browser to generate the multipart boundary for FormData uploads
    if (nextConfig.data instanceof FormData) {
      delete nextConfig.headers['Content-Type'];
    } else if (nextConfig.data !== undefined && !nextConfig.headers['Content-Type']) {
      nextConfig.headers['Content-Type'] = 'application/json';
    }

    return nextConfig;
  },
  (error) => Promise.reject(normalizeApiError(error))
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = normalizeApiError(error);
    const isProtectedRequest = Boolean(error?.config?.requiresAuth);
    const requestUrl = error?.config?.url || '';
    const isAuthEntryPoint =
      requestUrl.includes('/api/admin/login') || requestUrl.includes('/api/admin/register');

    if (isProtectedRequest && !isAuthEntryPoint) {
      if (normalized.status === 401) {
        setStoredToken(null);
        window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT, { detail: normalized }));
      } else if (normalized.status === 403) {
        window.dispatchEvent(new CustomEvent(AUTH_FORBIDDEN_EVENT, { detail: normalized }));
      }
    }

    return Promise.reject(normalized);
  }
);

export function normalizeApiError(error) {
  if (!error) {
    return {
      isNormalized: true,
      status: 0,
      message: 'An unexpected error occurred. Please try again.',
      code: 'UNKNOWN_ERROR',
      isNetworkError: false,
      isNotFound: false,
    };
  }

  if (error.isNormalized) return error;

  const status = error.response?.status || 0;
  const responseData = error.response?.data;
  const serverMessage =
    typeof responseData === 'string' && responseData.length < 240
      ? responseData
      : responseData?.message || responseData?.error || responseData?.msg || '';

  const isNetworkError =
    !error.response &&
    (error.code === 'ERR_NETWORK' ||
      error.message === 'Network Error' ||
      error.code === 'ECONNABORTED');

  let fallbackMessage = 'Unable to complete the request. Please try again.';
  if (isNetworkError) {
    fallbackMessage =
      error.code === 'ECONNABORTED'
        ? 'The server took too long to respond. Please try again in a moment.'
        : 'Unable to reach the server. Please check your internet connection and try again.';
  } else if (status === 400) {
    fallbackMessage = serverMessage || 'Please check the entered details and try again.';
  } else if (status === 401) {
    fallbackMessage = serverMessage || 'Invalid credentials or your session has expired. Please sign in again.';
  } else if (status === 403) {
    fallbackMessage = serverMessage || 'Access denied. Admin authorization is required.';
  } else if (status === 404) {
    fallbackMessage = serverMessage || 'The requested record could not be found.';
  } else if (status === 409) {
    fallbackMessage = serverMessage || 'A record with these details already exists.';
  } else if (status >= 500) {
    fallbackMessage = 'The server encountered an error. Please try again shortly.';
  }

  return {
    isNormalized: true,
    status,
    message: serverMessage && status < 500 ? serverMessage : fallbackMessage,
    code: error.code || (status ? `HTTP_${status}` : 'REQUEST_ERROR'),
    isNetworkError,
    isNotFound: status === 404,
  };
}

export default api;
