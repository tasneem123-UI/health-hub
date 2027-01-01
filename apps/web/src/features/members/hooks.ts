import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { membersService } from './services';
import type { Role } from '../organizations/types';
export const useMembers = (org: string, enabled: boolean) =>
  useQuery({
    queryKey: ['members', org],
    queryFn: ({ signal }) => membersService.list(org, signal),
    enabled: !!org && enabled,
  });
export function useMemberActions(org: string) {
  const client = useQueryClient();
  const refresh = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ['members', org] }),
      client.invalidateQueries({ queryKey: ['session'] }),
    ]);
  const add = useMutation({
    mutationFn: (body: { userId: string; role: Role }) => membersService.add(org, body),
    onSuccess: refresh,
  });
  const update = useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) => membersService.update(org, id, role),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (id: string) => membersService.remove(org, id),
    onSuccess: refresh,
  });
  return { add, update, remove };
}
