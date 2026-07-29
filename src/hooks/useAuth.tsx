import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole } from '../types';
import {
  AUTH_API, authFetch, setAuthTokens, removeAuthTokens, getAuthToken, parseApiError,
} from '../services/api';

/** Thrown by login() specifically when the account exists but isn't verified yet
 *  (backend: AccountNotVerifiedException, HTTP 403) — lets Login.tsx redirect to
 *  /verify-otp instead of just showing a generic error banner. */
export class AccountNotVerifiedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AccountNotVerifiedError';
  }
}

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, role: UserRole) => Promise<void>;
  registerPatient: (username: string, email: string, password: string) => Promise<void>;
  bootstrapAdmin: (username: string, email: string, password: string) => Promise<void>;
  registerStaff: (username: string, email: string, password: string, role: UserRole) => Promise<void>;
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
      removeAuthTokens();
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
      const message = await parseApiError(response, 'Login failed');
      if (response.status === 403) {
        // AccountNotVerifiedException — the account is real, just not verified yet.
        throw new AccountNotVerifiedError(message);
      }
      throw new Error(message);
    }

    // AuthResponse: { accessToken, refreshToken, tokenType, expiresIn }
    const data = await response.json();
    setAuthTokens(data.accessToken, data.refreshToken);
    await fetchCurrentUser();
  };

  const register = async (username: string, email: string, password: string, role: UserRole) => {
    const response = await fetch(`${AUTH_API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, role: role.toUpperCase() }),
    });

    if (!response.ok) {
      throw new Error(await parseApiError(response, 'Registration failed'));
    }
  };

  const registerPatient = async (username: string, email: string, password: string) => {
    const response = await fetch(`${AUTH_API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, role: 'PATIENT' }),
    });

    if (!response.ok) {
      throw new Error(await parseApiError(response, 'Registration failed'));
    }
  };

  // One-time endpoint — creates the first ADMIN on a fresh database.
  // No auth token needed/sent since no admin exists yet to be logged in as.
  const bootstrapAdmin = async (username: string, email: string, password: string) => {
    const response = await fetch(`${AUTH_API}/auth/bootstrap-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, role: 'ADMIN' }),
    });

    if (!response.ok) {
      throw new Error(await parseApiError(response, 'Bootstrap failed'));
    }
  };

  // Admin-only — creates a staff account with any role. Requires the calling
  // admin's JWT, which authFetch attaches automatically from storage.
  const registerStaff = async (username: string, email: string, password: string, role: UserRole) => {
    await authFetch(`${AUTH_API}/auth/register-staff`, {
      method: 'POST',
      body: JSON.stringify({ username, email, password, role: role.toUpperCase() }),
    });
  };

  const logout = () => {
    removeAuthTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      role: user?.role ?? null, 
      login, 
      register, 
      registerPatient, 
      bootstrapAdmin, 
      registerStaff, 
      logout, 
      isAuthenticated: !!user, 
      isLoading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
