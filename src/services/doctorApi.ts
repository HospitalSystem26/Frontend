import { authFetch } from './api';
import { 
  ApiResponse, 
  SpringPage, 
  BackendDoctor, 
  AvailabilityResponse, 
  ReviewResponse,
  DoctorSpecialty
} from '../types';

// Base URL for doctor service - Vite will inject this
export const DOCTOR_API = import.meta.env.VITE_DOCTOR_API_URL || 'http://localhost:8085';

// Types for requests
export interface CreateDoctorRequest {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  specialty: DoctorSpecialty;
  licenseNumber: string;
  yearsOfExperience: number;
  consultationFee: number;
  bio?: string;
  qualifications?: string;
  hospitalAffiliation?: string;
  consultationAddress?: string;
  slotDurationMinutes?: number;
}

// ... rest of your doctorApi code