import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole } from '../types';
import { AUTH_API, authFetch, setAuthToken, removeAuthToken, getAuthToken } from '../services/api';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  login: (email: string, password: string) => Promise<void>;
  registerPatient: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCurrentUser = async () => {
    try {
      const data = await authFetch(`${AUTH_API}/auth/me`);
      const normalizedRole = data.role.toLowerCase() as UserRole;
      setUser({
        id: data.id,
        name: data.username,
        role: normalizedRole,
        title: normalizedRole.charAt(0).toUpperCase() + normalizedRole.slice(1),
      });
    } catch (err) {
      removeAuthToken();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (getAuthToken()) {
      fetchCurrentUser();
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const response = await fetch(`${AUTH_API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      let msg = 'Login failed';
      try {
        const errData = await response.json();
        msg = errData.message || msg;
      } catch (e) {
        // ignore
      }
      throw new Error(msg);
    }

    const data = await response.json();
    setAuthToken(data.accessToken);
    await fetchCurrentUser();
  };

  const registerPatient = async (username: string, email: string, password: string) => {
    const response = await fetch(`${AUTH_API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, role: 'PATIENT' }),
    });

    if (!response.ok) {
      let msg = 'Registration failed';
      try {
        const errData = await response.json();
        msg = errData.message || msg;
      } catch (e) {
        // ignore
      }
      throw new Error(msg);
    }
  };

  const logout = () => {
    removeAuthToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, role: user?.role ?? null, login, registerPatient, logout, isAuthenticated: !!user, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
