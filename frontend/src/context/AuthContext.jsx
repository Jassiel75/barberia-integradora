import { createContext, useContext, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem('barberia_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem('barberia_token'));

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('barberia:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('barberia:unauthorized', handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    const { data } = await axiosClient.post('/api/auth/login', { email, password });
    const sessionUser = {
      id: data.id,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    };
    localStorage.setItem('barberia_token', data.token);
    localStorage.setItem('barberia_user', JSON.stringify(sessionUser));
    setToken(data.token);
    setUser(sessionUser);
    return sessionUser;
  };

  const logout = () => {
    localStorage.removeItem('barberia_token');
    localStorage.removeItem('barberia_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }
  return ctx;
}

