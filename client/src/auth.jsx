import { createContext, useContext, useEffect, useState } from 'react';
import { request } from './api';
const AuthContext = createContext(null);
export function AuthProvider({
  children
}) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const refresh = async () => {
    try {
      const data = await request('/auth/me');
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void refresh();
  }, []);
  const login = async (email, password) => {
    const d = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password
      })
    });
    setUser(d.user);
  };
  const register = async body => {
    const d = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body)
    });
    setUser(d.user);
  };
  const logout = async () => {
    try {
      await request('/auth/logout', {
        method: 'POST'
      });
    } finally {
      setUser(null);
    }
  };
  return <AuthContext.Provider value={{
    user,
    loading,
    login,
    register,
    logout,
    refresh
  }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
