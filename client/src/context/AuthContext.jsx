import { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import {
  clearStoredToken,
  getStoredToken,
  registerUnauthorizedHandler,
  setStoredToken,
} from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearAuth = useCallback(() => {
    clearStoredToken();
    setUser(null);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearAuth();
    });
  }, [clearAuth]);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const currentUser = await authService.getMe();
      setUser(currentUser);
    } catch {
      clearAuth();
    } finally {
      setLoading(false);
    }
  }, [clearAuth]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const registerStudent = useCallback(async (payload) => {
    const data = await authService.register(payload);
    setStoredToken(data.token, true);
    setUser(data.user);
    return data.user;
  }, []);

  const loginStudent = useCallback(async (payload) => {
    const data = await authService.login(payload);
    setStoredToken(data.token, Boolean(payload.rememberMe));
    setUser(data.user);
    return data.user;
  }, []);

  const loginManagement = useCallback(async (payload) => {
    const data = await authService.managementLogin(payload);
    setStoredToken(data.token, Boolean(payload.rememberMe));
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore network errors during logout
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        isAuthenticated: Boolean(user),
        registerStudent,
        loginStudent,
        loginManagement,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
