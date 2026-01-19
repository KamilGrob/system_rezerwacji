'use client';

import { authService } from '@/services/authService';
import api from '@/utils/api';
import { Login, Register, User, UserRole } from '@/utils/api-dtos';
import { useRouter } from 'next/navigation';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: Login) => Promise<void>;
  register: (data: Register) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const setSession = (token: string, role: string) => {
    localStorage.setItem('token', token);
    api.defaults.headers.common['token'] = token;
    checkUserLoggedIn();

    if (role === UserRole.Admin) router.push('/employees');
    else if (role === UserRole.Employee) router.push('/appointments');
    else router.push('/booking');
  };

  const login = async (data: Login) => {
    try {
      const res = await authService.login(data);
      setSession(res.token, res.role);
    } catch (error) {
      throw error;
    }
  };

  const register = async (data: Register) => {
    try {
      const res = await authService.register(data);
      setSession(res.token, res.role);
    } catch (error) {
      throw error;
    }
  };

  const checkUserLoggedIn = useCallback(async () => {
    const token = localStorage.getItem('token');

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      api.defaults.headers.common['token'] = token;
      const res = await api.get('/auth/verify');
      setUser(res.data);
    } catch (err) {
      console.error('Błąd weryfikacji tokena:', err);
      localStorage.removeItem('token');
      delete api.defaults.headers.common['token'];
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkUserLoggedIn();
  }, [checkUserLoggedIn]);

  const logout = () => {
    localStorage.removeItem('token');
    delete api.defaults.headers.common['token'];
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
