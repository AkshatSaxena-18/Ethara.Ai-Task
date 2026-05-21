import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

const storedUser = () => {
  const rawUser = localStorage.getItem('ttm_user');
  return rawUser ? JSON.parse(rawUser) : null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(storedUser);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('ttm_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('ttm_user');
    }
  }, [user]);

  const authenticate = async (endpoint, payload) => {
    setLoading(true);
    try {
      const { data } = await api.post(`/auth/${endpoint}`, payload);
      localStorage.setItem('ttm_token', data.token);
      setUser(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const signup = (payload) => authenticate('signup', payload);
  const login = (payload) => authenticate('login', payload);

  const logout = () => {
    localStorage.removeItem('ttm_token');
    localStorage.removeItem('ttm_user');
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, signup, login, logout }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
};