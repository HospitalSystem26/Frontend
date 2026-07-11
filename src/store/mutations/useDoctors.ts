import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchAllDoctors,
  fetchDoctorById,
  fetchMyDoctorProfile,
  searchDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  updateDoctorStatus,
  fetchDoctorAvailability,
  setDoctorAvailability,
  fetchDoctorReviews,
} from '../requests/doctorRequests';
import {
  CreateDoctorRequest,
  UpdateDoctorRequest,
  AvailabilityRequest,
  DoctorSpecialty,
  DoctorStatus,
} from '../../types';

export const useDoctors = (page = 0, size = 10, sortBy = 'firstName') =>
  useQuery({
    queryKey: ['doctors', page, size, sortBy],
    queryFn: () => fetchAllDoctors(page, size, sortBy),
  });

export const useDoctor = (id: string | undefined) =>
  useQuery({
    queryKey: ['doctor', id],
    queryFn: () => fetchDoctorById(id as string),
    enabled: !!id,
  });

/**
 * A logged-in doctor's own profile. The backend 404s if no doctor profile
 * has been provisioned yet for the current user — surface that as
 * `notProvisioned: true` instead of a generic error so the page can show
 * "contact your administrator" rather than a scary failure state.
 */
export const useMyDoctorProfile = (enabled: boolean) => {
  const query = useQuery({
    queryKey: ['doctor', 'my-profile'],
    queryFn: fetchMyDoctorProfile,
    enabled,
    retry: false,
  });

  const notProvisioned = query.isError && (query.error as any)?.response?.status === 404;

  return { ...query, notProvisioned };
};

export const useDoctorSearch = (params: {
  specialty?: DoctorSpecialty;
  name?: string;
  page?: number;
  size?: number;
}) =>
  useQuery({
    queryKey: ['doctors', 'search', params],
    queryFn: () => searchDoctors(params),
  });

export const useDoctorAvailability = (id: string | undefined) =>
  useQuery({
    queryKey: ['doctor', id, 'availability'],
    queryFn: () => fetchDoctorAvailability(id as string),
    enabled: !!id,
  });

export const useDoctorReviews = (id: string | undefined, page = 0, size = 10) =>
  useQuery({
    queryKey: ['doctor', id, 'reviews', page, size],
    queryFn: () => fetchDoctorReviews(id as string, page, size),
    enabled: !!id,
  });

export const useCreateDoctor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateDoctorRequest) => createDoctor(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
    },
  });
};

export const useUpdateDoctor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateDoctorRequest }) =>
      updateDoctor(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      queryClient.invalidateQueries({ queryKey: ['doctor', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['doctor', 'my-profile'] });
    },
  });
};

export const useDeleteDoctor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDoctor(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
    },
  });
};

export const useUpdateDoctorStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: DoctorStatus }) =>
      updateDoctorStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
    },
  });
};

export const useSetDoctorAvailability = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: AvailabilityRequest }) =>
      setDoctorAvailability(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['doctor', variables.id, 'availability'] });
    },
  });
};
