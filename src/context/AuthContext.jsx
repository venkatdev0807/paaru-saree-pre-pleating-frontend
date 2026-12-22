import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AUTH_EXPIRED_EVENT,
  AUTH_FORBIDDEN_EVENT,
  getStoredToken,
  setStoredToken,
} from '../services/api.js';
import {
  getAdminProfile,
  isAuthenticated as hasStoredToken,
  loginAdmin,
  registerAdmin as registerAdminApi,
} from '../features/admin/services/adminApi.js';
import { ADMIN_USER_STORAGE_KEY } from '../utils/constants.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

function readStoredAdmin() {
  try {
    const raw = localStorage.getItem(ADMIN_USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStoredAdmin(admin) {
  try {
    if (admin) {
      localStorage.setItem(ADMIN_USER_STORAGE_KEY, JSON.stringify(admin));
    } else {
      localStorage.removeItem(ADMIN_USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage issues
  }
}

export function AuthProvider({ children }) {
  const toast = useToast();
  const [token, setToken] = useState(() => getStoredToken());
  const [admin, setAdmin] = useState(() => readStoredAdmin());
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  const logoutAdmin = useCallback(() => {
    setStoredToken(null);
    writeStoredAdmin(null);
    setToken(null);
    setAdmin(null);
  }, []);

  useEffect(() => {
    const handleExpired = () => {
      logoutAdmin();
      toast.error('Your admin session has expired. Please sign in again.');
    };
    const handleForbidden = () => {
      logoutAdmin();
      toast.error('Access denied. Please sign in with an authorized admin account.');
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    window.addEventListener(AUTH_FORBIDDEN_EVENT, handleForbidden);
    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
      window.removeEventListener(AUTH_FORBIDDEN_EVENT, handleForbidden);
    };
  }, [logoutAdmin, toast]);

  useEffect(() => {
    let active = true;
    const currentToken = getStoredToken();
    if (!currentToken) {
      setLoading(false);
      return undefined;
    }

    getAdminProfile()
      .then((profile) => {
        if (!active) return;
        setAdmin(profile);
        writeStoredAdmin(profile);
      })
      .catch((err) => {
        if (!active) return;
        // 401/403 already handled by interceptor event; clear token if invalid
        if (err?.status === 401 || err?.status === 403) {
          logoutAdmin();
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [logoutAdmin]);

  const login = useCallback(async ({ email, password }) => {
    const result = await loginAdmin({ email, password });
    if (!result.success || !result.token) {
      throw {
        isNormalized: true,
        status: 401,
        message: result.message || 'Invalid credentials or missing authentication token.',
      };
    }

    setStoredToken(result.token);
    setToken(result.token);

    let profile = result.admin;
    if (!profile) {
      profile = await getAdminProfile();
    }
    setAdmin(profile);
    writeStoredAdmin(profile);
    return profile;
  }, []);

  const registerAdmin = useCallback(async ({ name, email, password }) => {
    return registerAdminApi({ name, email, password });
  }, []);

  const isAuthenticated = Boolean(token && hasStoredToken());

  return (
    <AuthContext.Provider
      value={{
        admin,
        loading,
        isAuthenticated,
        loginAdmin: login,
        registerAdmin,
        getAdminProfile,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
