import axiosInstance from '../../services/axiosInstance';
import { PHARMACY_ROUTES } from '../../services/apiRoutes';
import { PageResponse, MedicineResponse, MedicineRequest, MedicinePriceResponse } from '../../types';

// Pharmacy Service returns data directly — no { success, data } wrapper.

export const fetchAllMedicines = async (params: {
  name?: string;
  supplier?: string;
  page?: number;
  size?: number;
  sort?: string;
}): Promise<PageResponse<MedicineResponse>> => {
  const response = await axiosInstance.get<PageResponse<MedicineResponse>>(PHARMACY_ROUTES.ALL, {
    params: { page: 0, size: 10, ...params },
  });
  return response.data;
};

export const fetchMedicineById = async (id: string): Promise<MedicineResponse> => {
  const response = await axiosInstance.get<MedicineResponse>(PHARMACY_ROUTES.BY_ID(id));
  return response.data;
};

export const fetchExpiringSoon = async (): Promise<MedicineResponse[]> => {
  const response = await axiosInstance.get<MedicineResponse[]>(PHARMACY_ROUTES.EXPIRING_SOON);
  return response.data;
};

export const fetchLowStock = async (threshold = 10): Promise<MedicineResponse[]> => {
  const response = await axiosInstance.get<MedicineResponse[]>(PHARMACY_ROUTES.LOW_STOCK, {
    params: { threshold },
  });
  return response.data;
};

export const fetchMedicinePrice = async (id: string): Promise<MedicinePriceResponse> => {
  const response = await axiosInstance.get<MedicinePriceResponse>(PHARMACY_ROUTES.PRICE(id));
  return response.data;
};

/** ADMIN only */
export const createMedicine = async (payload: MedicineRequest): Promise<MedicineResponse> => {
  const response = await axiosInstance.post<MedicineResponse>(PHARMACY_ROUTES.ALL, payload);
  return response.data;
};

/** ADMIN only */
export const updateMedicine = async (
  id: string,
  payload: MedicineRequest
): Promise<MedicineResponse> => {
  const response = await axiosInstance.put<MedicineResponse>(PHARMACY_ROUTES.UPDATE(id), payload);
  return response.data;
};

/** ADMIN only */
export const deleteMedicine = async (id: string): Promise<void> => {
  await axiosInstance.delete(PHARMACY_ROUTES.DELETE(id));
};
