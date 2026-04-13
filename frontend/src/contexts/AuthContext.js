import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = api.getStoredToken();
    if (!token) { setLoading(false); return; }
    api.setAuthToken(token);
    try {
      const { user: u } = await api.getMe();
      setUser(u);
    } catch {
      api.setAuthToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  const login = async (email, password) => {
    const result = await api.login(email, password);
    api.setAuthToken(result.token);
    setUser(result.user);
    return result;
  };

  const register = async (data) => {
    const result = await api.register(data);
    api.setAuthToken(result.token);
    setUser(result.user);
    return result;
  };

  const logout = () => {
    api.setAuthToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const { user: u } = await api.getMe();
      setUser(u);
    } catch {}
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
