import { api, searchParams } from '../../shared/lib/api';
import type { Doctor } from './types';
export const doctorsService = {
  search: (filters: { name?: string; specialty?: string }, signal?: AbortSignal) =>
    api<Doctor[]>(`/doctors${searchParams(filters)}`, { signal }),
  list: (organizationId: string, signal?: AbortSignal) =>
    api<Doctor[]>(`/organizations/${organizationId}/doctors`, { signal }),
  create: (organizationId: string, body: { name: string; specialty: string }) =>
    api<Doctor>(`/organizations/${organizationId}/doctors`, { method: 'POST', body }),
};
