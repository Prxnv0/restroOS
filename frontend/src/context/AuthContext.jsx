import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { login, logout, fetchMe, getToken, setToken, clearToken } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Try to restore session from localStorage token on mount.
  // localStorage is sync so the token is available immediately.
  const restoreSession = useCallback(async () => {
    // If there's no token in localStorage, skip the fetch and just stop loading
    if (!getToken()) {
      setLoading(false);
      return;
    }
    try {
      const { user } = await fetchMe();
      setUser(user);
    } catch (err) {
      // Token may be stale/invalid — clear it and treat as not logged in
      clearToken();
      // v2: tell the user why (e.g. a manager deactivated the account).
      if (/deactivated/i.test(err?.message || '') && !window.location.search.includes('reason=')) {
        window.location.replace(`/login?reason=${encodeURIComponent(err.message)}`);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const handleLogin = async (email, password) => {
    setError(null);
    try {
      const result = await login(email, password);
      // Save token to localStorage so it survives incognito 3rd-party-cookie blocks
      if (result.token) setToken(result.token);
      setUser(result.user);
      return { ok: true };
    } catch (err) {
      const message = err.message || 'Login failed';
      setError(message);
      return { ok: false, message };
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      clearToken();
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    error,
    login: handleLogin,
    logout: handleLogout,
    // Merge fields into the signed-in user (e.g. after changing password).
    updateUser: (patch) => setUser((u) => (u ? { ...u, ...patch } : u)),
    isAuthenticated: !!user,
    isManager: user?.role === 'MANAGER',
    isWaiter: user?.role === 'WAITER',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}