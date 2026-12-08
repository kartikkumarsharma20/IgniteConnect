import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import { connectSocket, disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('ignitehub_token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('ignitehub_user');
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('ignitehub_token')));

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('ignitehub_token', nextToken);
    localStorage.setItem('ignitehub_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
    connectSocket(nextToken);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem('ignitehub_token');
    localStorage.removeItem('ignitehub_user');
    setToken(null);
    setUser(null);
    disconnectSocket();
  }, []);

  const refreshMe = useCallback(async () => {
    if (!localStorage.getItem('ignitehub_token')) {
      setLoading(false);
      return null;
    }
    try {
      const me = await userService.getMe();
      setUser(me);
      localStorage.setItem('ignitehub_user', JSON.stringify(me));
      return me;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    if (token) {
      connectSocket(token);
      refreshMe();
    } else {
      setLoading(false);
    }
    return () => disconnectSocket();
  }, [token, refreshMe]);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    persistSession(data.token, data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    persistSession(data.token, data.user);
    return data.user;
  };

  const logout = async () => {
    await authService.logout();
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        refreshMe,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
