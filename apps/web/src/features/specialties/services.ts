import { api } from '../../shared/lib/api';
export interface Specialty {
  _id: string;
  name: string;
  organizationId: string;
}
export const specialtiesService = {
  all: (signal?: AbortSignal) => api<string[]>('/specialties', { signal }),
  list: (id: string, signal?: AbortSignal) =>
    api<Specialty[]>(`/organizations/${id}/specialties`, { signal }),
  create: (id: string, name: string) =>
    api<Specialty>(`/organizations/${id}/specialties`, { method: 'POST', body: { name } }),
};
