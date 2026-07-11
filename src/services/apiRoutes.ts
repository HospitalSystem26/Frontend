// ─────────────────────────────────────────────────────────────────────────
// Base URLs — one per microservice this frontend talks to directly.
// Auth Service (8081) is a teammate's scope; we only ever *read* the JWT
// it produces from localStorage, never call it from here.
// ─────────────────────────────────────────────────────────────────────────
export const DOCTOR_BASE = 'http://localhost:8085';
export const LAB_BASE = 'http://localhost:8083';
export const PHARMACY_BASE = 'http://localhost:8082';

// ── Doctor Service ──────────────────────────────────────────────────────
export const DOCTOR_ROUTES = {
  ALL: `${DOCTOR_BASE}/api/v1/doctors`,
  BY_ID: (id: string) => `${DOCTOR_BASE}/api/v1/doctors/${id}`,
  MY_PROFILE: `${DOCTOR_BASE}/api/v1/doctors/my-profile`,
  SEARCH: `${DOCTOR_BASE}/api/v1/doctors/search`,
  UPDATE: (id: string) => `${DOCTOR_BASE}/api/v1/doctors/${id}`,
  DELETE: (id: string) => `${DOCTOR_BASE}/api/v1/doctors/${id}`,
  STATUS: (id: string) => `${DOCTOR_BASE}/api/v1/doctors/${id}/status`,
  UPLOAD_PHOTO: (id: string) => `${DOCTOR_BASE}/api/v1/doctors/${id}/upload-photo`,
  AVAILABILITY: (id: string) => `${DOCTOR_BASE}/api/v1/doctors/${id}/availability`,
  BLOCKED_DATES: (id: string) => `${DOCTOR_BASE}/api/v1/doctors/${id}/blocked-dates`,
  REVIEWS: (id: string) => `${DOCTOR_BASE}/api/v1/doctors/${id}/reviews`,
  AI_GENERATE_BIO: (id: string) => `${DOCTOR_BASE}/api/v1/doctors/${id}/ai/generate-bio`,
  AI_EXTRACT_CV: `${DOCTOR_BASE}/api/v1/doctors/ai/extract-cv`,
  AI_RECOMMEND: `${DOCTOR_BASE}/api/v1/doctors/recommend`,
};

// ── Laboratory Service ──────────────────────────────────────────────────
export const LAB_ROUTES = {
  ALL: `${LAB_BASE}/labtests`,
  BY_ID: (id: string) => `${LAB_BASE}/labtests/${id}`,
  BY_PATIENT: (patientId: string) => `${LAB_BASE}/labtests/patient/${patientId}`,
  BY_DOCTOR: (doctorId: string) => `${LAB_BASE}/labtests/doctor/${doctorId}`,
  UPDATE_RESULT: (id: string) => `${LAB_BASE}/labtests/${id}`,
  CANCEL: (id: string) => `${LAB_BASE}/labtests/${id}/cancel`,
  DELETE: (id: string) => `${LAB_BASE}/labtests/${id}`,
};

// ── Pharmacy Service ────────────────────────────────────────────────────
export const PHARMACY_ROUTES = {
  ALL: `${PHARMACY_BASE}/medicines`,
  BY_ID: (id: string) => `${PHARMACY_BASE}/medicines/${id}`,
  UPDATE: (id: string) => `${PHARMACY_BASE}/medicines/${id}`,
  DELETE: (id: string) => `${PHARMACY_BASE}/medicines/${id}`,
  EXPIRING_SOON: `${PHARMACY_BASE}/medicines/expiring-soon`,
  LOW_STOCK: `${PHARMACY_BASE}/medicines/low-stock`,
  PRICE: (id: string) => `${PHARMACY_BASE}/medicines/${id}/price`,
};
