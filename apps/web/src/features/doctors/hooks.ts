import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { doctorsService } from './services';
export const useDoctorSearch = (filters: { name?: string; specialty?: string }) =>
  useQuery({
    queryKey: ['doctors', 'search', filters],
    queryFn: ({ signal }) => doctorsService.search(filters, signal),
  });
export const useOrganizationDoctors = (id: string) =>
  useQuery({
    queryKey: ['doctors', id],
    queryFn: ({ signal }) => doctorsService.list(id, signal),
    enabled: !!id,
  });
export function useCreateDoctor(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { name: string; specialty: string }) => doctorsService.create(id, body),
    onSuccess: () => client.invalidateQueries({ queryKey: ['doctors'] }),
  });
}
