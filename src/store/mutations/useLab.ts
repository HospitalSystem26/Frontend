import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchAllLabTests,
  fetchLabTestById,
  fetchLabTestsByPatient,
  fetchLabTestsByDoctor,
  createLabTest,
  updateLabTestResult,
  cancelLabTest,
  deleteLabTest,
} from '../requests/labRequests';
import { CreateLabTestRequest, UpdateLabTestResultRequest, LabTestStatus } from '../../types';

export const useLabTests = (params: { status?: LabTestStatus; page?: number; size?: number }) =>
  useQuery({
    queryKey: ['labtests', params],
    queryFn: () => fetchAllLabTests(params),
  });

export const useLabTest = (id: string | undefined) =>
  useQuery({
    queryKey: ['labtest', id],
    queryFn: () => fetchLabTestById(id as string),
    enabled: !!id,
  });

export const useLabTestsByPatient = (patientId: string | undefined) =>
  useQuery({
    queryKey: ['labtests', 'patient', patientId],
    queryFn: () => fetchLabTestsByPatient(patientId as string),
    enabled: !!patientId,
  });

export const useLabTestsByDoctor = (doctorId: string | undefined) =>
  useQuery({
    queryKey: ['labtests', 'doctor', doctorId],
    queryFn: () => fetchLabTestsByDoctor(doctorId as string),
    enabled: !!doctorId,
  });

export const useCreateLabTest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLabTestRequest) => createLabTest(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['labtests'] });
    },
  });
};

export const useUpdateLabTestResult = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateLabTestResultRequest }) =>
      updateLabTestResult(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['labtests'] });
    },
  });
};

export const useCancelLabTest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cancelLabTest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['labtests'] });
    },
  });
};

export const useDeleteLabTest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteLabTest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['labtests'] });
    },
  });
};
