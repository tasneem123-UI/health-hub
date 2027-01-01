import { api } from '../../shared/lib/api';
export interface Department {
  _id: string;
  name: string;
  organizationId: string;
}
export const departmentsService = {
  list: (id: string, signal?: AbortSignal) =>
    api<Department[]>(`/organizations/${id}/departments`, { signal }),
  create: (id: string, name: string) =>
    api<Department>(`/organizations/${id}/departments`, { method: 'POST', body: { name } }),
};
