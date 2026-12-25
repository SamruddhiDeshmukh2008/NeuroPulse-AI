import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('neuropulse_token');
      const savedUser = localStorage.getItem('neuropulse_user');
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    } catch (err) {
      console.warn('Failed to restore session:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const saveSession = useCallback((tokenValue, userValue) => {
    try {
      localStorage.setItem('neuropulse_token', tokenValue);
      localStorage.setItem('neuropulse_user', JSON.stringify(userValue));
    } catch (err) {
      console.warn('Failed to save session:', err);
    }
    setToken(tokenValue);
    setUser(userValue);
  }, []);

  const register = useCallback(async ({ name, email, password, category }) => {
    const res = await api.register({ name, email, password, category });
    saveSession(res.data.token, res.data.user);
    return res.data;
  }, [saveSession]);

  const login = useCallback(async ({ email, password }) => {
    const res = await api.login({ email, password });
    saveSession(res.data.token, res.data.user);
    return res.data;
  }, [saveSession]);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem('neuropulse_token');
      localStorage.removeItem('neuropulse_user');
    } catch (err) {
      console.warn('Failed to clear session:', err);
    }
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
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
