import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, UserCheck, Calendar, BedDouble, CreditCard,
  Pill, FlaskConical, Package, UserCog, BarChart3, Settings, Plus, X,
  Sparkles, Stethoscope,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSidebar } from '../../context/SidebarContext';

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

// Shared nav items — identical for both admin and doctor, aside from the
// Dashboard link itself which points to a different route per role.
const sharedMainNav: NavItem[] = [
  { label: 'Patients', icon: Users, path: '/patients' },
  { label: 'Doctors', icon: UserCheck, path: '/doctors' },
  { label: 'Appointments', icon: Calendar, path: '/appointments' },
  { label: 'Admissions', icon: BedDouble, path: '/admissions' },
  { label: 'Billing', icon: CreditCard, path: '/billing' },
  { label: 'Pharmacy', icon: Pill, path: '/pharmacy' },
  { label: 'Laboratory', icon: FlaskConical, path: '/laboratory' },
  { label: 'Inventory', icon: Package, path: '/inventory' },
  { label: 'AI Tools', icon: Sparkles, path: '/doctors/ai-tools' },
];

const sharedBottomNav: NavSection = {
  title: 'ADMINISTRATION',
  items: [
    { label: 'Staff', icon: UserCog, path: '/staff' },
    { label: 'Reports', icon: BarChart3, path: '/reports' },
    { label: 'Settings', icon: Settings, path: '/settings' },
  ],
};

const adminMainNav: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  ...sharedMainNav,
];

const doctorMainNav: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/doctor-dashboard' },
  ...sharedMainNav,
];

// Patients only see what's relevant to them — no staff/admin-side tools.
const patientMainNav: NavItem[] = [
  { label: 'My Appointments', icon: Calendar, path: '/appointments' },
  { label: 'Find a Doctor', icon: UserCheck, path: '/doctors' },
  { label: 'Symptom Checker', icon: Stethoscope, path: '/symptom-checker' },
  { label: 'My Billing', icon: CreditCard, path: '/billing' },
];

const patientBottomNav: NavSection = {
  items: [
    { label: 'Settings', icon: Settings, path: '/settings' },
  ],
};

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { role } = useAuth();
  const { isOpen, close } = useSidebar();

  const isDoctor = role === 'doctor';
  const isPatient = role === 'patient';

  const mainNav = isPatient ? patientMainNav : isDoctor ? doctorMainNav : adminMainNav;
  const bottomNav = isPatient ? patientBottomNav : sharedBottomNav;

  // Active check — also highlight /doctor-dashboard when on that route
  const isActive = (path: string) => location.pathname === path;

  // Auto-close the mobile drawer whenever the route changes (e.g. after tapping a nav link)
  useEffect(() => {
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  return (
    <>
      {/* Backdrop — only rendered on mobile while the drawer is open */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={close}
          aria-hidden="true"
        />
      )}

      <aside
        className={`flex flex-col h-screen w-64 lg:w-56 flex-shrink-0 fixed lg:static inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
        style={{ backgroundColor: '#010211' }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between gap-3 px-4 py-5 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: '#6FFBBE22' }}
            >
              <Plus className="w-5 h-5" style={{ color: '#6FFBBE' }} />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm leading-tight text-white">MediCore</p>
              <p className="font-bold text-sm leading-tight text-white">HMS</p>
              <p className="text-[10px] uppercase tracking-wider" style={{ color: '#6FFBBE88' }}>
                Premium Healthcare
              </p>
            </div>
          </div>

          {/* Close button — mobile only */}
          <button
            onClick={close}
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all flex-shrink-0"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto scrollbar-hide py-4 px-2 space-y-0.5">
          {mainNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all"
                style={{
                  backgroundColor: active ? '#6FFBBE22' : 'transparent',
                  color: active ? '#6FFBBE' : '#9ca3af',
                }}
                onMouseEnter={e => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.backgroundColor = '#ffffff0f';
                    (e.currentTarget as HTMLElement).style.color = '#ffffff';
                  }
                }}
                onMouseLeave={e => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                    (e.currentTarget as HTMLElement).style.color = '#9ca3af';
                  }
                }}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* Bottom section */}
          <div className="pt-4">
            {bottomNav.title && (
              <p
                className="text-[10px] uppercase tracking-widest px-3 pb-2 font-semibold"
                style={{ color: '#6FFBBE55' }}
              >
                {bottomNav.title}
              </p>
            )}
            {bottomNav.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all"
                  style={{
                    backgroundColor: active ? '#6FFBBE22' : 'transparent',
                    color: active ? '#6FFBBE' : '#9ca3af',
                  }}
                  onMouseEnter={e => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.backgroundColor = '#ffffff0f';
                      (e.currentTarget as HTMLElement).style.color = '#ffffff';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!active) {
                      (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                      (e.currentTarget as HTMLElement).style.color = '#9ca3af';
                    }
                  }}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Quick Action */}
        <div className="p-4 border-t border-white/10">
          <button
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all"
            style={{ backgroundColor: '#6FFBBE', color: '#010211' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#4eeea8')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#6FFBBE')}
          >
            <Plus className="w-4 h-4" />
            Quick Action
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;