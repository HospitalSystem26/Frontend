import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Auth pages
import Login from '../pages/Login';
import Registration from '../pages/Registration';
import BootstrapAdmin from '../pages/BootstrapAdmin';
import VerifyOtp from '../pages/VerifyOtp';
import ResetPasswordOtp from '../pages/ResetPasswordOtp';

// Dashboard pages
import AdminDashboard from '../pages/AdminDashboard';
import DoctorDashboard from '../pages/DoctorDashboard';
import LabTechnicianDashboard from '../pages/LabTechnicianDashboard';
import NurseDashboard from '../pages/NurseDashboard';
import ReceptionistDashboard from '../pages/ReceptionistDashboard';

// Main pages
import Patients from '../pages/Patients';
import Doctors from '../pages/Doctors';
import DoctorAiTools from '../pages/DoctorAiTools';
import DoctorProfile from '../pages/DoctorProfile';
import DoctorSchedule from '../pages/DoctorSchedule';
import SymptomChecker from '../pages/SymptomChecker';
import Appointments from '../pages/Appointments';
import AppointmentDetail from '../pages/AppointmentDetail';
import AppointmentsCalendar from '../pages/AppointmentsCalendar';
import BookAppointment from '../pages/BookAppointment';
import Admissions from '../pages/Admissions';
import Billing from '../pages/Billing';
import InvoiceDetail from '../pages/InvoiceDetail';
import RevenueReport from '../pages/RevenueReport';
import Pharmacy from '../pages/Pharmacy';
import Laboratory from '../pages/Laboratory';
import Inventory from '../pages/Inventory';
import Staff from '../pages/Staff';
import StaffRegistration from '../pages/StaffRegistration';
import Reports from '../pages/Reports';
import Settings from '../pages/Settings';

// Protected route wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const DashboardRedirect: React.FC = () => {
  const { role } = useAuth();
  if (role === 'doctor') return <Navigate to="/doctor-dashboard" replace />;
  if (role === 'admin') return <Navigate to="/dashboard" replace />;
  if (role === 'lab_technician') return <Navigate to="/lab-technician-dashboard" replace />;
  if (role === 'nurse') return <Navigate to="/nurse-dashboard" replace />;
  if (role === 'receptionist') return <Navigate to="/receptionist-dashboard" replace />;
  // Default fallback for patient
  return <Navigate to="/appointments" replace />;
};

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading, role } = useAuth();
  if (isLoading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (role !== 'admin') return <Navigate to="/home" replace />;
  return <>{children}</>;
};

import Onboarding from '../pages/Onboarding';

const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/bootstrap-admin" element={<BootstrapAdmin />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/reset-password-otp" element={<ResetPasswordOtp />} />
        <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />

        {/* Smart dashboard — redirects based on role */}
        <Route path="/home" element={<ProtectedRoute><DashboardRedirect /></ProtectedRoute>} />

        {/* Admin dashboard — if a doctor somehow lands here, redirect */}
        <Route path="/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

        {/* Doctor dashboard */}
        <Route path="/doctor-dashboard" element={<ProtectedRoute><DoctorDashboard /></ProtectedRoute>} />

        {/* Lab Technician dashboard */}
        <Route path="/lab-technician-dashboard" element={<ProtectedRoute><LabTechnicianDashboard /></ProtectedRoute>} />

        {/* Nurse dashboard */}
        <Route path="/nurse-dashboard" element={<ProtectedRoute><NurseDashboard /></ProtectedRoute>} />

        {/* Receptionist dashboard */}
        <Route path="/receptionist-dashboard" element={<ProtectedRoute><ReceptionistDashboard /></ProtectedRoute>} />

        {/* Shared pages */}
        <Route path="/patients" element={<ProtectedRoute><Patients /></ProtectedRoute>} />
        <Route path="/doctors" element={<ProtectedRoute><Doctors /></ProtectedRoute>} />
        <Route path="/doctors/ai-tools" element={<ProtectedRoute><DoctorAiTools /></ProtectedRoute>} />
        <Route path="/doctors/:id" element={<ProtectedRoute><DoctorProfile /></ProtectedRoute>} />
        <Route path="/doctors/:id/schedule" element={<ProtectedRoute><DoctorSchedule /></ProtectedRoute>} />
        <Route path="/symptom-checker" element={<ProtectedRoute><SymptomChecker /></ProtectedRoute>} />
        <Route path="/appointments" element={<ProtectedRoute><Appointments /></ProtectedRoute>} />
        <Route path="/appointments/calendar" element={<ProtectedRoute><AppointmentsCalendar /></ProtectedRoute>} />
        <Route path="/appointments/book" element={<ProtectedRoute><BookAppointment /></ProtectedRoute>} />
        <Route path="/appointments/:id" element={<ProtectedRoute><AppointmentDetail /></ProtectedRoute>} />
        <Route path="/admissions" element={<ProtectedRoute><Admissions /></ProtectedRoute>} />
        <Route path="/billing" element={<ProtectedRoute><Billing /></ProtectedRoute>} />
        <Route path="/billing/revenue-report" element={<AdminRoute><RevenueReport /></AdminRoute>} />
        <Route path="/billing/invoices/:id" element={<ProtectedRoute><InvoiceDetail /></ProtectedRoute>} />
        <Route path="/pharmacy" element={<ProtectedRoute><Pharmacy /></ProtectedRoute>} />
        <Route path="/laboratory" element={<ProtectedRoute><Laboratory /></ProtectedRoute>} />
        <Route path="/inventory" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
        <Route path="/staff" element={<ProtectedRoute><Staff /></ProtectedRoute>} />
        <Route path="/staff/new" element={<AdminRoute><StaffRegistration /></AdminRoute>} />
        <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
