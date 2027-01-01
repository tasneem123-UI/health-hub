import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { schedulesService } from './services';
import type { SlotInput } from './types';
export const useAvailableSlots = (org: string, doctor: string) =>
  useQuery({
    queryKey: ['schedules', org, doctor, 'available'],
    queryFn: ({ signal }) => schedulesService.available(org, doctor, signal),
    enabled: !!org && !!doctor,
    staleTime: 0,
    refetchInterval: 30_000,
  });
export const useDoctorSchedule = (org: string, doctor: string, enabled: boolean) =>
  useQuery({
    queryKey: ['schedules', org, doctor, 'all'],
    queryFn: ({ signal }) => schedulesService.list(org, doctor, signal),
    enabled: !!org && !!doctor && enabled,
  });
export function useCreateSlots(org: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (body: { doctorId: string; slots: Omit<SlotInput, 'doctorId'>[] }) =>
      body.slots.length === 1
        ? [await schedulesService.create(org, { doctorId: body.doctorId, ...body.slots[0] })]
        : schedulesService.bulk(org, body),
    onSuccess: () => client.invalidateQueries({ queryKey: ['schedules', org] }),
  });
}
