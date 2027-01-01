import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { appointmentsService } from './services';
import type { AppointmentStatus } from './types';
export const useMyAppointments = (enabled = true) =>
  useQuery({
    queryKey: ['appointments', 'my'],
    queryFn: ({ signal }) => appointmentsService.mine(signal),
    enabled,
  });
export const useOrganizationAppointments = (org: string, enabled = true) =>
  useQuery({
    queryKey: ['appointments', org],
    queryFn: ({ signal }) => appointmentsService.list(org, signal),
    enabled: !!org && enabled,
  });
function useRefreshAppointments() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ['appointments'] }),
      client.invalidateQueries({ queryKey: ['schedules'] }),
      client.invalidateQueries({ queryKey: ['notifications'] }),
    ]);
}
export function useBookAppointment() {
  const refresh = useRefreshAppointments();
  return useMutation({
    mutationFn: appointmentsService.book,
    onSuccess: refresh,
    onError: refresh,
  });
}
export function useCancelAppointment() {
  const refresh = useRefreshAppointments();
  return useMutation({ mutationFn: appointmentsService.cancel, onSuccess: refresh });
}
export function useUpdateAppointmentStatus(org: string) {
  const refresh = useRefreshAppointments();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      appointmentsService.updateStatus(org, id, status),
    onSuccess: refresh,
  });
}
