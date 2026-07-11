import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  registerPatient: (username: string, email: string, password: string) => Promise<void>;
  /**
   * DEV-ONLY helper — simulates what the real login flow writes to localStorage
   * so the Doctor/Lab/Pharmacy integration can be exercised without a running
   * Auth Service. Delete this (and its usages in Login.tsx) once the real
   * login is wired up end-to-end.
   */
  devLogin: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_BASE = 'http://localhost:8081';

const titleByRole: Record<UserRole, string> = {
  doctor: 'Attending Physician',
  admin:  'Chief Medical Officer',
  nurse:  'Clinical Staff',
};

/** "DOCTOR" | "ADMIN" | "NURSE"  →  'doctor' | 'admin' | 'nurse' */
const normalizeRole = (raw: string | null): UserRole | null => {
  if (!raw) return null;
  const lower = raw.toLowerCase() as UserRole;
  if (lower === 'doctor' || lower === 'admin' || lower === 'nurse') return lower;
  return null;
};

/** "dr.smith@hospital.org" → "Dr Smith" */
const nameFromEmail = (email: string): string =>
  email
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

const readUserFromStorage = (): User | null => {
  const token = localStorage.getItem('authToken');
  if (!token) return null;

  const role   = normalizeRole(localStorage.getItem('userRole'));
  const userId = localStorage.getItem('userId');
  if (!role || !userId) return null;

  const storedName = localStorage.getItem('userName');
  const email      = localStorage.getItem('userEmail');
  const name       = storedName || (email ? nameFromEmail(email) : 'Staff Member');

  return { id: userId, name, role, title: titleByRole[role] };
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user,      setUser]      = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);   // true on first paint while we read storage

  // Hydrate from localStorage once on mount (covers page refresh)
  useEffect(() => {
    setUser(readUserFromStorage());
    setIsLoading(false);
  }, []);

  // Keep state in sync when localStorage is mutated in another tab
  useEffect(() => {
    const onStorage = () => setUser(readUserFromStorage());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // ── Real login — calls Auth Service POST /auth/login ──────────────────
  const login = useCallback(async (email: string, password: string) => {
    const response = await fetch(`${AUTH_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || 'Invalid email or password');
    }

    const data = await response.json();

    // Store exactly the keys every downstream consumer (axiosInstance, Sidebar,
    // Topbar, etc.) relies on.
    localStorage.setItem('authToken',    data.accessToken  ?? data.token ?? '');
    localStorage.setItem('refreshToken', data.refreshToken ?? '');
    localStorage.setItem('userRole',     data.role ?? '');
    localStorage.setItem('userId',       String(data.userId ?? data.id ?? ''));
    localStorage.setItem('userEmail',    email);
    if (data.name || data.username) {
      localStorage.setItem('userName', data.name ?? data.username);
    }

    setUser(readUserFromStorage());
  }, []);

  // ── Patient self-registration — calls Auth Service POST /auth/register ─
  const registerPatient = useCallback(async (username: string, email: string, password: string) => {
    const response = await fetch(`${AUTH_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, role: 'PATIENT' }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || 'Registration failed');
    }
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.clear();
    setUser(null);
    window.location.href = '/';
  }, []);

  // ── DEV-ONLY helper ───────────────────────────────────────────────────
  const devLogin = useCallback((role: UserRole) => {
    const fakeUserId = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`;
    localStorage.setItem('authToken',    `dev-${role}-token`);
    localStorage.setItem('refreshToken', `dev-${role}-refresh`);
    localStorage.setItem('userRole',     role.toUpperCase());
    localStorage.setItem('userId',       fakeUserId);
    localStorage.setItem('userEmail',    `${role}@hospital.org`);
    setUser(readUserFromStorage());
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, role: user?.role ?? null, isAuthenticated: !!user, isLoading, login, logout, registerPatient, devLogin }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
