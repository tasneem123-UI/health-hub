import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { specialtiesService } from './services';
export const useSpecialties = () =>
  useQuery({
    queryKey: ['specialties', 'all'],
    queryFn: ({ signal }) => specialtiesService.all(signal),
  });
export const useOrganizationSpecialties = (id: string) =>
  useQuery({
    queryKey: ['specialties', id],
    queryFn: ({ signal }) => specialtiesService.list(id, signal),
    enabled: !!id,
  });
export function useCreateSpecialty(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => specialtiesService.create(id, name),
    onSuccess: () => client.invalidateQueries({ queryKey: ['specialties'] }),
  });
}
