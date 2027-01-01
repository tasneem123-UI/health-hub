import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { patientsService } from './services';
export const usePatientProfile = (enabled: boolean) =>
  useQuery({
    queryKey: ['patient', 'me'],
    queryFn: ({ signal }) => patientsService.me(signal),
    enabled,
  });
export function useUpdatePatientProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: patientsService.update,
    onSuccess: (patient) => client.setQueryData(['patient', 'me'], patient),
  });
}
