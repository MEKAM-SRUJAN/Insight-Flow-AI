import React, { createContext, useContext, useEffect, useState } from 'react';
import api, { checkBackendHealth } from '../services/api';

const AuthContext = createContext();

const DEMO_USER = {
  id: 'demo-user',
  name: 'Demo Analyst',
  email: 'demo@insightflow.ai',
  role: 'USER',
  isDemo: true,
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('insightflow_user');
      return saved ? JSON.parse(saved) : DEMO_USER;
    } catch {
      return DEMO_USER;
    }
  });
  const [backendOnline, setBackendOnline] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    checkBackendHealth().then((online) => {
      if (active) setBackendOnline(online);
    });
    return () => {
      active = false;
    };
  }, []);

  const persistUser = (userData, token) => {
    setUser(userData);
    localStorage.setItem('insightflow_user', JSON.stringify(userData));
    if (token) {
      localStorage.setItem('insightflow_token', token);
    } else {
      localStorage.removeItem('insightflow_token');
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      if (backendOnline) {
        const res = await api.post('/auth/login', { email, password });
        const payload = res.data?.data;
        persistUser(
          { id: payload.id, name: payload.name, email: payload.email, role: payload.role, isDemo: false },
          payload.token
        );
        return { success: true };
      }
      // Graceful local session when backend is not configured
      const nameFromEmail = email.split('@')[0].replace(/[._-]/g, ' ');
      const formattedName = nameFromEmail.replace(/\b\w/g, (l) => l.toUpperCase());
      persistUser({ id: 'local-user', name: formattedName || 'Analyst', email, role: 'USER', isDemo: true });
      return { success: true, demo: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Unable to sign in. Check your credentials.',
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      if (backendOnline) {
        const res = await api.post('/auth/register', { name, email, password });
        const payload = res.data?.data;
        persistUser(
          { id: payload.id, name: payload.name, email: payload.email, role: payload.role, isDemo: false },
          payload.token
        );
        return { success: true };
      }
      persistUser({ id: 'local-user', name, email, role: 'USER', isDemo: true });
      return { success: true, demo: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Unable to create account.',
      };
    } finally {
      setLoading(false);
    }
  };

  const enterDemoMode = () => {
    persistUser(DEMO_USER);
  };

  const logout = () => {
    localStorage.removeItem('insightflow_token');
    persistUser(DEMO_USER);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        backendOnline,
        loading,
        login,
        register,
        enterDemoMode,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
