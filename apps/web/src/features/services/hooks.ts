import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { medicalServicesService } from './services';
export const useMedicalServices = (id: string) =>
  useQuery({
    queryKey: ['services', id],
    queryFn: ({ signal }) => medicalServicesService.list(id, signal),
    enabled: !!id,
  });
export function useCreateMedicalService(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => medicalServicesService.create(id, name),
    onSuccess: () => client.invalidateQueries({ queryKey: ['services', id] }),
  });
}
