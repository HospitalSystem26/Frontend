export type UserRole = 'doctor' | 'admin' | 'nurse';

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

// ─────────────────────────────────────────────────────────────────────────
// Backend integration types — Doctor / Laboratory / Pharmacy services
// ─────────────────────────────────────────────────────────────────────────

/** Wrapper shape returned by every Doctor Service endpoint. */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

/** Spring Data `Page<T>` shape — returned by paginated endpoints on all 3 services. */
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // current page index (0-based)
  size: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

/** Generic error shape used by Lab + Pharmacy services (Doctor service uses ApiResponse with success:false). */
export interface ApiErrorResponse {
  status: number;
  error: string;
  message: string;
  timestamp: string;
  validationErrors?: Record<string, string>;
}

// ── Doctor Service ──────────────────────────────────────────────────────

export type DoctorSpecialty =
  | 'CARDIOLOGY' | 'DERMATOLOGY' | 'EMERGENCY_MEDICINE' | 'ENDOCRINOLOGY'
  | 'GASTROENTEROLOGY' | 'GENERAL_PRACTICE' | 'GYNECOLOGY' | 'HEMATOLOGY'
  | 'INFECTIOUS_DISEASE' | 'INTERNAL_MEDICINE' | 'NEPHROLOGY' | 'NEUROLOGY'
  | 'OBSTETRICS' | 'ONCOLOGY' | 'OPHTHALMOLOGY' | 'ORTHOPEDICS'
  | 'OTOLARYNGOLOGY' | 'PEDIATRICS' | 'PSYCHIATRY' | 'PULMONOLOGY'
  | 'RADIOLOGY' | 'RHEUMATOLOGY' | 'SURGERY' | 'UROLOGY';

export type DoctorStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'ON_LEAVE';

export interface DoctorResponse {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  specialty: DoctorSpecialty;
  bio: string | null;
  yearsOfExperience: number;
  licenseNumber: string;
  qualifications: string | null;
  profileImageUrl: string | null;
  hospitalAffiliation: string | null;
  consultationAddress: string | null;
  consultationFee: number;
  slotDurationMinutes: number;
  status: DoctorStatus;
  averageRating: number;
  totalReviews: number;
  acceptingNewPatients: boolean;
  createdAt: string;
}

export interface CreateDoctorRequest {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  specialty: DoctorSpecialty;
  licenseNumber: string;
  yearsOfExperience: number;
  consultationFee: number;
  qualifications?: string;
  hospitalAffiliation?: string;
  consultationAddress?: string;
  slotDurationMinutes?: number;
}

/** All fields optional — send only what changed. */
export interface UpdateDoctorRequest {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  bio?: string;
  qualifications?: string;
  hospitalAffiliation?: string;
  consultationAddress?: string;
  consultationFee?: number;
  slotDurationMinutes?: number;
  acceptingNewPatients?: boolean;
}

export interface AvailabilitySlotRequest {
  dayOfWeek: 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
  startTime: string; // "09:00"
  endTime: string; // "17:00"
}

export interface AvailabilityRequest {
  slots: AvailabilitySlotRequest[];
}

export interface AvailabilityResponse {
  id: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  active: boolean;
}

export interface ReviewResponse {
  id: string;
  patientId: string;
  patientName: string;
  rating: number;
  comment: string;
  sentiment: string | null;
  flagged: boolean;
  createdAt: string;
}

// ── Laboratory Service ──────────────────────────────────────────────────

export type LabTestStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

/** Note: there is no `priority` field on this service — do not add one back. */
export interface LabTestResponse {
  id: string;
  testName: string;
  result: string | null;
  status: LabTestStatus;
  patientId: string;
  doctorId: string;
  requestedAt: string;
  completedAt: string | null;
  notes: string | null;
}

export interface CreateLabTestRequest {
  testName: string;
  patientId: string;
  notes?: string;
}

export interface UpdateLabTestResultRequest {
  result: string;
  notes?: string;
}

// ── Pharmacy Service ────────────────────────────────────────────────────

export type MedicineStatus = 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Expiring Soon';

/** Note: there is no `category` or `ref` field on this service — use `supplier` instead. */
export interface MedicineResponse {
  id: string;
  name: string;
  quantity: number;
  expiryDate: string;
  supplier: string;
  pricePerUnit: number;
  status: MedicineStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MedicineRequest {
  name: string;
  quantity: number;
  expiryDate: string;
  supplier: string;
  pricePerUnit: number;
}

export interface MedicinePriceResponse {
  id: string;
  pricePerUnit: number;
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
