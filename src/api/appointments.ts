import { apiClient } from './client';

// Mirrors AppointmentResponse.java field-for-field.
export interface AppointmentResponse {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  appointmentDate: string;   // ISO date, e.g. "2024-10-06"
  startTime: string;         // "HH:mm:ss"
  endTime: string;           // "HH:mm:ss"
  type: string;              // AppointmentType enum value
  status: string;            // AppointmentStatus enum value
  reason: string | null;
  notes: string | null;
  aiSummary: string | null;
  meetingLink: string | null;
  cancellationReason: string | null;
  cancellationNote: string | null;
  cancellationRiskScore: number | null;
  consultationFee: number | null;
  createdAt: string;
  updatedAt: string;
}

// Spring Data's standard Page<T> JSON shape.
interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export function getAllAppointments(page = 0, size = 20) {
  return apiClient.get<PageResponse<AppointmentResponse>>(
    `/api/v1/appointments/admin/all?page=${page}&size=${size}`
  );
}