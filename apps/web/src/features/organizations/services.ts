import { api, searchParams } from '../../shared/lib/api';
import type { Organization } from './types';
export const organizationsService = {
  list: (filters: { name?: string; type?: string }, signal?: AbortSignal) =>
    api<Organization[]>(`/organizations${searchParams(filters)}`, { signal }),
  get: (id: string, signal?: AbortSignal) => api<Organization>(`/organizations/${id}`, { signal }),
  create: (body: { name: string; type: Organization['type'] }) =>
    api<Organization>('/organizations', { method: 'POST', body }),
  update: (id: string, body: { name: string; type: Organization['type'] }) =>
    api<Organization>(`/organizations/${id}`, { method: 'PATCH', body }),
};
