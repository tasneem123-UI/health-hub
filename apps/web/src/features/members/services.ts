import { api } from '../../shared/lib/api';
import type { Member, Role } from '../organizations/types';
export const membersService = {
  list: (org: string, signal?: AbortSignal) =>
    api<Member[]>(`/organizations/${org}/members`, { signal }),
  add: (org: string, body: { userId: string; role: Role }) =>
    api<Member>(`/organizations/${org}/members`, { method: 'POST', body }),
  update: (org: string, id: string, role: Role) =>
    api<Member>(`/organizations/${org}/members/${id}`, { method: 'PATCH', body: { role } }),
  remove: (org: string, id: string) =>
    api<{ message: string }>(`/organizations/${org}/members/${id}`, { method: 'DELETE' }),
};
