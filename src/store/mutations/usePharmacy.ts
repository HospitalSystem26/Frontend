import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchAllMedicines,
  fetchMedicineById,
  fetchExpiringSoon,
  fetchLowStock,
  fetchMedicinePrice,
  createMedicine,
  updateMedicine,
  deleteMedicine,
} from '../requests/pharmacyRequests';
import { MedicineRequest } from '../../types';

export const useMedicines = (params: {
  name?: string;
  supplier?: string;
  page?: number;
  size?: number;
  sort?: string;
}) =>
  useQuery({
    queryKey: ['medicines', params],
    queryFn: () => fetchAllMedicines(params),
  });

export const useMedicine = (id: string | undefined) =>
  useQuery({
    queryKey: ['medicine', id],
    queryFn: () => fetchMedicineById(id as string),
    enabled: !!id,
  });

export const useExpiringSoonMedicines = () =>
  useQuery({
    queryKey: ['medicines', 'expiring-soon'],
    queryFn: fetchExpiringSoon,
  });

export const useLowStockMedicines = (threshold = 10) =>
  useQuery({
    queryKey: ['medicines', 'low-stock', threshold],
    queryFn: () => fetchLowStock(threshold),
  });

export const useMedicinePrice = (id: string | undefined) =>
  useQuery({
    queryKey: ['medicine', id, 'price'],
    queryFn: () => fetchMedicinePrice(id as string),
    enabled: !!id,
  });

export const useCreateMedicine = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: MedicineRequest) => createMedicine(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
    },
  });
};

export const useUpdateMedicine = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: MedicineRequest }) =>
      updateMedicine(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
    },
  });
};

export const useDeleteMedicine = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteMedicine(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
    },
  });
};
