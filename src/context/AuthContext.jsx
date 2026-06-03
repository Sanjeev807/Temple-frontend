import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import templeApi from '../api/templeApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => templeApi.auth.getToken());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setReady(true);
      return;
    }

    if (!token) {
      setUser(null);
      setReady(true);
      return;
    }

    const storedUser = window.localStorage.getItem('temple_auth_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        templeApi.auth.clearToken();
        window.localStorage.removeItem('temple_auth_user');
        setToken(null);
        setUser(null);
      }
    }
    setReady(true);
  }, [token]);

  const saveSession = (session) => {
    templeApi.auth.setToken(session.token);
    window.localStorage.setItem('temple_auth_user', JSON.stringify(session.user));
    setToken(session.token);
    setUser(session.user);
  };

  const clearSession = () => {
    templeApi.auth.clearToken();
    window.localStorage.removeItem('temple_auth_user');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      ready,
      isAuthenticated: Boolean(token && user),
      login: async (credentials) => {
        const result = await templeApi.auth.login(credentials);
        saveSession(result);
        return result;
      },
      signup: async (payload) => {
        const result = await templeApi.auth.signup(payload);
        saveSession(result);
        return result;
      },
      logout: clearSession,
      setSession: saveSession,
    }),
    [ready, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
};