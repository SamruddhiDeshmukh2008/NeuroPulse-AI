import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const restoreSession = useCallback(async () => {
    try {
      const response = await api.getCurrentUser();
      setUser(response.data.user);
    } catch (error) {
      if (error.response?.status !== 401) {
        console.error('Could not restore session:', error);
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => setUser(null);
    window.addEventListener('neuropulse:session-expired', handleSessionExpired);
    try {
      localStorage.removeItem('neuropulse_token');
      if (import.meta.env.VITE_USE_MOCK !== 'true') {
        localStorage.removeItem('neuropulse_user');
      }
    } catch (error) {
      console.warn('Could not remove old client auth data:', error);
    }
    restoreSession();
    return () => window.removeEventListener('neuropulse:session-expired', handleSessionExpired);
  }, [restoreSession]);

  const register = useCallback(async ({ name, email, password, category }) => {
    const response = await api.register({ name, email, password, category });
    setUser(response.data.user);
    return response.data;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const response = await api.login({ email, password });
    setUser(response.data.user);
    return response.data;
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    try {
      await api.logout();
    } catch (error) {
      console.warn('Could not end the server session:', error);
    }
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    register,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
