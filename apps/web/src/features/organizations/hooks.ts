import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { organizationsService } from './services';
import type { Organization } from './types';
export const useOrganizations = (filters: { name?: string; type?: string } = {}) =>
  useQuery({
    queryKey: ['organizations', filters],
    queryFn: ({ signal }) => organizationsService.list(filters, signal),
  });
export const useOrganization = (id: string, enabled = true) =>
  useQuery({
    queryKey: ['organizations', id],
    queryFn: ({ signal }) => organizationsService.get(id, signal),
    enabled: !!id && enabled,
  });
export function useCreateOrganization() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: organizationsService.create,
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ['organizations'] }),
        client.invalidateQueries({ queryKey: ['session'] }),
      ]);
    },
  });
}
export function useUpdateOrganization(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { name: string; type: Organization['type'] }) =>
      organizationsService.update(id, body),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ['organizations'] }),
        client.invalidateQueries({ queryKey: ['session'] }),
      ]);
    },
  });
}
