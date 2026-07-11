import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// ── Auth pages ────────────────────────────────────────────────────────────
import Login                    from '../pages/Login';
import Registration             from '../pages/Registration';
import EmailVerificationPending from '../pages/EmailVerificationPending';

// ── Pages added by auth teammate (lazy-loaded — they may not exist yet;
//    the app won't crash if they're missing at runtime, only if navigated to) ─
const BootstrapAdmin    = lazy(() => import('../pages/BootstrapAdmin'));
const VerifyOtp         = lazy(() => import('../pages/VerifyOtp'));
const ResetPasswordOtp  = lazy(() => import('../pages/ResetPasswordOtp'));
const StaffRegistration = lazy(() => import('../pages/StaffRegistration'));

// ── Dashboard pages ───────────────────────────────────────────────────────
import AdminDashboard  from '../pages/AdminDashboard';
import DoctorDashboard from '../pages/DoctorDashboard';

// ── Main pages ────────────────────────────────────────────────────────────
import Patients             from '../pages/Patients';
import Doctors              from '../pages/Doctors';
import Appointments         from '../pages/Appointments';
import AppointmentsCalendar from '../pages/AppointmentsCalendar';
import Admissions           from '../pages/Admissions';
import Billing              from '../pages/Billing';
import Pharmacy             from '../pages/Pharmacy';
import Laboratory           from '../pages/Laboratory';
import Inventory            from '../pages/Inventory';
import Staff                from '../pages/Staff';
import Reports              from '../pages/Reports';
import Settings             from '../pages/Settings';

// ── Loading fallback for lazy routes ─────────────────────────────────────
const PageLoader = () => (
  <div className="flex h-screen items-center justify-center">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#010211]" />
  </div>
);

// ── Route guards ──────────────────────────────────────────────────────────

/** Blocks unauthenticated users. Shows a spinner while auth state is loading. */
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/" replace />;
  return <>{children}</>;
};

/** Redirects to the role-appropriate dashboard after login. */
const DashboardRedirect: React.FC = () => {
  const { role } = useAuth();
  if (role === 'doctor') return <Navigate to="/doctor-dashboard" replace />;
  return <Navigate to="/dashboard" replace />;
};

/** Admin-only guard — non-admins are bounced to /home which re-redirects them. */
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading, role } = useAuth();
  if (isLoading)        return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (role !== 'admin') return <Navigate to="/home" replace />;
  return <>{children}</>;
};

// ── Router ────────────────────────────────────────────────────────────────
const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ── Public routes ──────────────────────────────────────────── */}
          <Route path="/"               element={<Login />} />
          <Route path="/register"       element={<Registration />} />
          <Route path="/verify-email"   element={<EmailVerificationPending />} />

          {/* Auth-teammate pages — lazy so missing files don't crash the app */}
          <Route path="/bootstrap-admin"    element={<BootstrapAdmin />} />
          <Route path="/verify-otp"         element={<VerifyOtp />} />
          <Route path="/reset-password-otp" element={<ResetPasswordOtp />} />

          {/* ── Smart dashboard redirect ────────────────────────────────── */}
          <Route
            path="/home"
            element={<ProtectedRoute><DashboardRedirect /></ProtectedRoute>}
          />

          {/* ── Admin dashboard ─────────────────────────────────────────── */}
          <Route
            path="/dashboard"
            element={<AdminRoute><AdminDashboard /></AdminRoute>}
          />

          {/* ── Doctor dashboard ─────────────────────────────────────────── */}
          <Route
            path="/doctor-dashboard"
            element={<ProtectedRoute><DoctorDashboard /></ProtectedRoute>}
          />

          {/* ── Shared pages ─────────────────────────────────────────────── */}
          <Route path="/patients"              element={<ProtectedRoute><Patients /></ProtectedRoute>} />
          <Route path="/doctors"               element={<ProtectedRoute><Doctors /></ProtectedRoute>} />
          <Route path="/appointments"          element={<ProtectedRoute><Appointments /></ProtectedRoute>} />
          <Route path="/appointments/calendar" element={<ProtectedRoute><AppointmentsCalendar /></ProtectedRoute>} />
          <Route path="/admissions"            element={<ProtectedRoute><Admissions /></ProtectedRoute>} />
          <Route path="/billing"               element={<ProtectedRoute><Billing /></ProtectedRoute>} />
          <Route path="/pharmacy"              element={<ProtectedRoute><Pharmacy /></ProtectedRoute>} />
          <Route path="/laboratory"            element={<ProtectedRoute><Laboratory /></ProtectedRoute>} />
          <Route path="/inventory"             element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
          <Route path="/staff"                 element={<ProtectedRoute><Staff /></ProtectedRoute>} />
          <Route path="/staff/new"             element={<AdminRoute><StaffRegistration /></AdminRoute>} />
          <Route path="/reports"               element={<ProtectedRoute><Reports /></ProtectedRoute>} />
          <Route path="/settings"              element={<ProtectedRoute><Settings /></ProtectedRoute>} />

          {/* ── Fallback ─────────────────────────────────────────────────── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default AppRouter;
