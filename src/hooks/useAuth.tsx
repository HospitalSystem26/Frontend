import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  logout: () => void;
  /**
   * DEV-ONLY helper, not part of the real auth contract.
   *
   * The Auth Service (port 8081) is a teammate's separate scope and isn't
   * wired up yet, so there is no real `/login` call to make here. This
   * writes the same localStorage keys the real login flow will write
   * (`authToken`, `refreshToken`, `userRole`, `userId`, `userName`) so the
   * rest of the app — and the Doctor/Lab/Pharmacy integration in
   * particular — can be exercised end-to-end today. Once the auth
   * teammate's login call is in place it should write these same keys and
   * this helper can simply be deleted; nothing else needs to change.
   */
  devLogin: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const titleByRole: Record<UserRole, string> = {
  doctor: 'Attending Physician',
  admin: 'Chief Medical Officer',
  nurse: 'Clinical Staff',
};

/** Derives a display name from an email address, e.g. "dr.smith@hospital.org" -> "Dr Smith". */
const nameFromEmail = (email: string): string =>
  email
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

/** Normalizes the JWT's uppercase role ("DOCTOR" | "ADMIN" | "NURSE") to the lowercase UserRole the rest of the app uses. */
const normalizeRole = (raw: string | null): UserRole | null => {
  if (!raw) return null;
  const lower = raw.toLowerCase();
  if (lower === 'doctor' || lower === 'admin' || lower === 'nurse') return lower;
  return null;
};

const readUserFromStorage = (): User | null => {
  const token = localStorage.getItem('authToken');
  if (!token) return null;

  const role = normalizeRole(localStorage.getItem('userRole'));
  const userId = localStorage.getItem('userId');
  if (!role || !userId) return null;

  // Not part of the documented localStorage contract, but the login page
  // can optionally store it; fall back to deriving a name from the email
  // (also optionally stored) or a generic label.
  const storedName = localStorage.getItem('userName');
  const email = localStorage.getItem('userEmail');
  const name = storedName || (email ? nameFromEmail(email) : 'Staff Member');

  return {
    id: userId,
    name,
    role,
    title: titleByRole[role],
  };
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => readUserFromStorage());

  // Keep auth state in sync if localStorage changes in another tab
  // (e.g. logging out elsewhere), or is cleared by the 401 interceptor.
  useEffect(() => {
    const onStorage = () => setUser(readUserFromStorage());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const logout = useCallback(() => {
    localStorage.clear();
    setUser(null);
    window.location.href = '/';
  }, []);

  const devLogin = useCallback((role: UserRole) => {
    // Fake but well-formed values so downstream UUID-typed API params don't blow up.
    const fakeUserId = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`;
    localStorage.setItem('authToken', `dev-${role}-token`);
    localStorage.setItem('refreshToken', `dev-${role}-refresh`);
    localStorage.setItem('userRole', role.toUpperCase());
    localStorage.setItem('userId', fakeUserId);
    localStorage.setItem('userEmail', `${role}@hospital.org`);
    setUser(readUserFromStorage());
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, role: user?.role ?? null, isAuthenticated: !!user, logout, devLogin }}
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
