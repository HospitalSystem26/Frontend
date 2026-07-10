export type UserRole = 'doctor' | 'admin' | 'nurse' | 'receptionist' | 'lab_technician' | 'patient';

export interface PaginatedResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
  };
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface BackendMedicine {
  id: string;
  name: string;
  quantity: number;
  expiryDate: string;
  supplier: string;
  pricePerUnit: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Expiring Soon';
}

export interface BackendLabTest {
  id: string;
  testName: string;
  result: string | null;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  patientId: string;
  doctorId: string;
  requestedAt: string;
  completedAt: string | null;
  notes: string | null;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  title: string;
  avatar?: string;
  department?: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  patientId: string;
  department: string;
  primaryPhysician: string;
  status: 'Stable' | 'Critical' | 'Observing' | 'Discharged';
  avatar?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  location: string;
  rating?: number;
  reviews?: number;
  status: 'Available' | 'Off Duty' | 'Busy';
  avatar?: string;
}

export interface Appointment {
  id: string;
  time: string;
  duration: string;
  patientName: string;
  patientId: string;
  patientPhone?: string;
  patientInitials?: string;
  patientAvatar?: string;
  doctor: string;
  department: string;
  room: string;
  type: string;
  status: 'Confirmed' | 'Pending' | 'Cancelled' | 'Checked In' | 'Waiting' | 'Priority';
}

export interface Invoice {
  id: string;
  patientName: string;
  patientInitials?: string;
  department?: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
}

export interface LabRequest {
  patientName: string;
  patientId: string;
  testType: string;
  priority: 'STAT' | 'Urgent' | 'Routine';
  requestedBy: string;
  status?: string;
}

export interface LabResult {
  testName: string;
  severity: 'CRITICAL HIGH' | 'NORMAL' | 'HIGH' | 'LOW';
  value: string;
  unit: string;
  patientName: string;
  patientId: string;
  orderedBy: string;
  completedTime?: string;
}

export interface Medicine {
  name: string;
  ref: string;
  category: string;
  quantity: number;
  expiryDate: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Expiring Soon';
}

export interface SidebarItem {
  label: string;
  icon: string;
  path: string;
}

export interface SidebarSection {
  title?: string;
  items: SidebarItem[];
}

export interface StatCard {
  label: string;
  value: string | number;
  subValue?: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  badge?: string;
  badgeType?: 'critical' | 'warning' | 'info';
  icon?: string;
}
