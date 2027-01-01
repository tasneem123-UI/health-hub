import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { departmentsService } from './services';
export const useDepartments = (id: string) =>
  useQuery({
    queryKey: ['departments', id],
    queryFn: ({ signal }) => departmentsService.list(id, signal),
    enabled: !!id,
  });
export function useCreateDepartment(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => departmentsService.create(id, name),
    onSuccess: () => client.invalidateQueries({ queryKey: ['departments', id] }),
  });
}
