import { api } from '../../shared/lib/api';
import type { Appointment, AppointmentStatus } from './types';
export const appointmentsService = {
  mine: (signal?: AbortSignal) => api<Appointment[]>('/appointments/my', { signal }),
  list: (org: string, signal?: AbortSignal) =>
    api<Appointment[]>(`/appointments/organization/${org}`, { signal }),
  book: (scheduleId: string) =>
    api<{ _id: string; status: AppointmentStatus }>('/appointments', {
      method: 'POST',
      body: { scheduleId },
    }),
  cancel: (id: string) => api<{ _id: string }>(`/appointments/${id}/cancel`, { method: 'PATCH' }),
  updateStatus: (org: string, id: string, status: AppointmentStatus) =>
    api<{ _id: string }>(`/appointments/${org}/${id}/status`, {
      method: 'PATCH',
      body: { status },
    }),
};
