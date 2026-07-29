// ─────────────────────────────────────────────────────────────────────────
// Shared response envelope used by Doctor, Appointment, and Billing services
// ─────────────────────────────────────────────────────────────────────────

/** Every Doctor/Appointment/Billing service endpoint wraps its payload like this. */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

/** Spring Data Page<T> shape returned inside `.data` for paginated endpoints. */
export interface SpringPage<T> {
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

export type UserRole = 'doctor' | 'admin' | 'nurse' | 'receptionist' | 'lab_technician' | 'patient';

export interface BackendPatient {
  id: string;
  firstName: string;
  lastName: string;
  contactNumber: string;
  email: string;
  bloodGroup: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  medicalHistory: string | null;
  address: string | null;
}

export interface PatientRequest {
  firstName: string;
  lastName: string;
  contactNumber: string;
  email: string;
  bloodGroup?: string;
  dateOfBirth?: string;
  gender?: string;
  medicalHistory?: string;
  address?: string;
}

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

// ─────────────────────────────────────────────────────────────────────────
// Doctor Service (port 8085) — /api/v1/doctors
// ─────────────────────────────────────────────────────────────────────────

export type DoctorSpecialty =
  | 'CARDIOLOGY' | 'DERMATOLOGY' | 'EMERGENCY_MEDICINE' | 'ENDOCRINOLOGY'
  | 'GASTROENTEROLOGY' | 'GENERAL_PRACTICE' | 'GYNECOLOGY' | 'HEMATOLOGY'
  | 'INFECTIOUS_DISEASE' | 'INTERNAL_MEDICINE' | 'NEPHROLOGY' | 'NEUROLOGY'
  | 'OBSTETRICS' | 'ONCOLOGY' | 'OPHTHALMOLOGY' | 'ORTHOPEDICS'
  | 'OTOLARYNGOLOGY' | 'PEDIATRICS' | 'PSYCHIATRY' | 'PULMONOLOGY'
  | 'RADIOLOGY' | 'RHEUMATOLOGY' | 'SURGERY' | 'UROLOGY';

export type BackendDoctorStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'ON_LEAVE';

export interface BackendDoctor {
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
  status: BackendDoctorStatus;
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

export interface BlockedDateRequest {
  date: string; // ISO LocalDate
  reason?: string;
}

export interface ReviewRequest {
  rating: number; // 1–5
  comment?: string;
  patientName: string;
}

export interface ReviewResponse {
  id: string;
  patientId: string;
  patientName: string;
  rating: number;
  comment: string | null;
  sentiment: string | null;
  flagged: boolean;
  createdAt: string;
}

export type CvExtractResult = Record<string, string>;

// ─────────────────────────────────────────────────────────────────────────
// Appointment Service (port 8086) — /api/v1/appointments
// ─────────────────────────────────────────────────────────────────────────

export type AppointmentType2 = 'IN_PERSON' | 'TELEMEDICINE';
export type BackendAppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW' | 'RESCHEDULED';
export type CancellationReason =
  | 'PATIENT_REQUEST' | 'DOCTOR_UNAVAILABLE' | 'EMERGENCY' | 'RESCHEDULED' | 'NO_SHOW' | 'OTHER';

export interface BackendAppointment {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  appointmentDate: string; // ISO LocalDate
  startTime: string; // "09:00:00"
  endTime: string;
  type: AppointmentType2;
  status: BackendAppointmentStatus;
  reason: string;
  notes: string | null;
  aiSummary: string | null;
  meetingLink: string | null;
  cancellationReason: CancellationReason | null;
  cancellationNote: string | null;
  cancellationRiskScore: number | null;
  consultationFee: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookAppointmentRequest {
  doctorId: string;
  appointmentDate: string;
  startTime: string; // "09:00"
  type: AppointmentType2;
  reason: string;
}

export interface CancelAppointmentRequest {
  reason: CancellationReason;
  note?: string;
}

export interface RescheduleAppointmentRequest {
  newDate: string;
  newStartTime: string;
  reason?: string;
}

export interface NotesRequest {
  notes: string;
}

export interface SlotResponse {
  startTime: string;
  endTime: string;
  available: boolean;
}

// ─────────────────────────────────────────────────────────────────────────
// Billing Service (port 8087) — /api/v1/billing
// ─────────────────────────────────────────────────────────────────────────

export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'PARTIALLY_PAID' | 'OVERDUE' | 'WAIVED' | 'CANCELLED';
export type PaymentGateway = 'FLUTTERWAVE' | 'PAYAZA' | 'CASH' | 'INSURANCE';
export type PaymentMethod = 'CARD' | 'BANK_TRANSFER' | 'USSD' | 'CASH' | 'INSURANCE' | 'MOBILE_MONEY';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';

export interface BackendInvoice {
  id: string;
  invoiceNumber: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  appointmentDate: string;
  consultationFee: number;
  additionalCharges: number;
  discountAmount: number;
  vatAmount: number;
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
  insuranceCoverageAmount: number | null;
  insuranceProvider: string | null;
  currency: string;
  status: InvoiceStatus;
  aiExplanation: string | null;
  waiverReason: string | null;
  createdAt: string;
}

export interface BackendPayment {
  id: string;
  invoiceId: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  gateway: PaymentGateway;
  status: PaymentStatus;
  paymentLink: string | null;
  gatewayReference: string | null;
  createdAt: string;
}

export interface CashPaymentRequest {
  amount: number;
}

export interface DiscountRequest {
  amount: number;
  reason: string;
}

export interface InsuranceRequest {
  provider: string;
  policyNumber: string;
  coverageAmount: number;
}

export interface RevenueReportResponse {
  totalRevenue: number;
  currency: string;
  outstandingInvoices: number;
  from: string;
  to: string;
}

export type BedStatus = 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE';
export type AdmissionStatus = 'ADMITTED' | 'DISCHARGED' | 'TRANSFERRED';

export interface BedDTO {
  id: number;
  ward: string;
  bedNumber: string;
  status: BedStatus;
}

export interface BackendAdmission {
  id: number;
  patientId: string;
  admittingDoctorId: string | null;
  bed: BedDTO;
  admissionDate: string;
  expectedDischargeDate: string | null;
  actualDischargeDate: string | null;
  status: AdmissionStatus;
  reasonForAdmission: string | null;
  notes: String | null;
}

export interface AdmitPatientRequest {
  patientId: string;
  admittingDoctorId?: string;
  bedId: number;
  expectedDischargeDate?: string;
  reasonForAdmission?: string;
  notes?: string;
}

export interface BackendInventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  reorderThreshold: number;
  supplier: string;
  lastRestockedDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryItemRequest {
  name: string;
  category: string;
  quantity: number;
  unit: string;
  reorderThreshold: number;
  supplier: string;
}

export interface SpringPage<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}




