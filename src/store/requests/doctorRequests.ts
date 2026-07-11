import axiosInstance from '../../services/axiosInstance';
import { DOCTOR_ROUTES } from '../../services/apiRoutes';
import {
  ApiResponse,
  PageResponse,
  DoctorResponse,
  DoctorSpecialty,
  CreateDoctorRequest,
  UpdateDoctorRequest,
  AvailabilityRequest,
  AvailabilityResponse,
  ReviewResponse,
  DoctorStatus,
} from '../../types';

// Doctor Service wraps every payload in { success, message, data, timestamp } —
// unwrap `.data` here so hooks/components never have to think about it.

export const fetchAllDoctors = async (
  page = 0,
  size = 10,
  sortBy = 'firstName'
): Promise<PageResponse<DoctorResponse>> => {
  const response = await axiosInstance.get<ApiResponse<PageResponse<DoctorResponse>>>(
    DOCTOR_ROUTES.ALL,
    { params: { page, size, sortBy } }
  );
  return response.data.data;
};

export const fetchDoctorById = async (id: string): Promise<DoctorResponse> => {
  const response = await axiosInstance.get<ApiResponse<DoctorResponse>>(DOCTOR_ROUTES.BY_ID(id));
  return response.data.data;
};

export const fetchMyDoctorProfile = async (): Promise<DoctorResponse> => {
  const response = await axiosInstance.get<ApiResponse<DoctorResponse>>(DOCTOR_ROUTES.MY_PROFILE);
  return response.data.data;
};

export const searchDoctors = async (params: {
  specialty?: DoctorSpecialty;
  name?: string;
  page?: number;
  size?: number;
}): Promise<PageResponse<DoctorResponse>> => {
  const response = await axiosInstance.get<ApiResponse<PageResponse<DoctorResponse>>>(
    DOCTOR_ROUTES.SEARCH,
    { params: { page: 0, size: 10, ...params } }
  );
  return response.data.data;
};

export const createDoctor = async (payload: CreateDoctorRequest): Promise<DoctorResponse> => {
  const response = await axiosInstance.post<ApiResponse<DoctorResponse>>(DOCTOR_ROUTES.ALL, payload);
  return response.data.data;
};

export const updateDoctor = async (
  id: string,
  payload: UpdateDoctorRequest
): Promise<DoctorResponse> => {
  const response = await axiosInstance.put<ApiResponse<DoctorResponse>>(DOCTOR_ROUTES.UPDATE(id), payload);
  return response.data.data;
};

export const deleteDoctor = async (id: string): Promise<void> => {
  await axiosInstance.delete<ApiResponse<void>>(DOCTOR_ROUTES.DELETE(id));
};

export const updateDoctorStatus = async (id: string, status: DoctorStatus): Promise<void> => {
  await axiosInstance.patch<ApiResponse<void>>(DOCTOR_ROUTES.STATUS(id), null, { params: { status } });
};

export const uploadDoctorPhoto = async (id: string, file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await axiosInstance.post<ApiResponse<string>>(
    DOCTOR_ROUTES.UPLOAD_PHOTO(id),
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return response.data.data;
};

export const fetchDoctorAvailability = async (id: string): Promise<AvailabilityResponse[]> => {
  const response = await axiosInstance.get<ApiResponse<AvailabilityResponse[]>>(
    DOCTOR_ROUTES.AVAILABILITY(id)
  );
  return response.data.data;
};

export const setDoctorAvailability = async (
  id: string,
  payload: AvailabilityRequest
): Promise<AvailabilityResponse[]> => {
  const response = await axiosInstance.post<ApiResponse<AvailabilityResponse[]>>(
    DOCTOR_ROUTES.AVAILABILITY(id),
    payload
  );
  return response.data.data;
};

export const fetchDoctorReviews = async (
  id: string,
  page = 0,
  size = 10
): Promise<PageResponse<ReviewResponse>> => {
  const response = await axiosInstance.get<ApiResponse<PageResponse<ReviewResponse>>>(
    DOCTOR_ROUTES.REVIEWS(id),
    { params: { page, size } }
  );
  return response.data.data;
};

export const recommendDoctorBySymptoms = async (symptoms: string): Promise<string> => {
  const response = await axiosInstance.get<ApiResponse<string>>(DOCTOR_ROUTES.AI_RECOMMEND, {
    params: { symptoms },
  });
  return response.data.data;
};
