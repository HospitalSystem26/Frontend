import axiosInstance from '../../services/axiosInstance';
import { LAB_ROUTES } from '../../services/apiRoutes';
import {
  PageResponse,
  LabTestResponse,
  LabTestStatus,
  CreateLabTestRequest,
  UpdateLabTestResultRequest,
} from '../../types';

// Laboratory Service returns data directly — no { success, data } wrapper.

export const fetchAllLabTests = async (params: {
  status?: LabTestStatus;
  page?: number;
  size?: number;
}): Promise<PageResponse<LabTestResponse>> => {
  const response = await axiosInstance.get<PageResponse<LabTestResponse>>(LAB_ROUTES.ALL, {
    params: { page: 0, size: 10, ...params },
  });
  return response.data;
};

export const fetchLabTestById = async (id: string): Promise<LabTestResponse> => {
  const response = await axiosInstance.get<LabTestResponse>(LAB_ROUTES.BY_ID(id));
  return response.data;
};

export const fetchLabTestsByPatient = async (patientId: string): Promise<LabTestResponse[]> => {
  const response = await axiosInstance.get<LabTestResponse[]>(LAB_ROUTES.BY_PATIENT(patientId));
  return response.data;
};

export const fetchLabTestsByDoctor = async (doctorId: string): Promise<LabTestResponse[]> => {
  const response = await axiosInstance.get<LabTestResponse[]>(LAB_ROUTES.BY_DOCTOR(doctorId));
  return response.data;
};

export const createLabTest = async (payload: CreateLabTestRequest): Promise<LabTestResponse> => {
  const response = await axiosInstance.post<LabTestResponse>(LAB_ROUTES.ALL, payload);
  return response.data;
};

/** ADMIN only — setting a result automatically transitions the test to COMPLETED server-side. */
export const updateLabTestResult = async (
  id: string,
  payload: UpdateLabTestResultRequest
): Promise<LabTestResponse> => {
  const response = await axiosInstance.put<LabTestResponse>(LAB_ROUTES.UPDATE_RESULT(id), payload);
  return response.data;
};

export const cancelLabTest = async (id: string): Promise<{ message: string }> => {
  const response = await axiosInstance.put<{ message: string }>(LAB_ROUTES.CANCEL(id));
  return response.data;
};

export const deleteLabTest = async (id: string): Promise<void> => {
  await axiosInstance.delete(LAB_ROUTES.DELETE(id));
};
