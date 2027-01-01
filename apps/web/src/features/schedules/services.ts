import { api } from '../../shared/lib/api';
import type { Schedule, SlotInput } from './types';
export const schedulesService = {
  available: (org: string, doctor: string, signal?: AbortSignal) =>
    api<Schedule[]>(`/organizations/${org}/doctors/${doctor}/available`, { signal }),
  list: (org: string, doctor: string, signal?: AbortSignal) =>
    api<Schedule[]>(`/organizations/${org}/doctors/${doctor}/schedules`, { signal }),
  create: (org: string, body: SlotInput) =>
    api<Schedule>(`/organizations/${org}/schedules`, { method: 'POST', body }),
  bulk: (org: string, body: { doctorId: string; slots: Omit<SlotInput, 'doctorId'>[] }) =>
    api<Schedule[]>(`/organizations/${org}/schedules/bulk`, { method: 'POST', body }),
};
