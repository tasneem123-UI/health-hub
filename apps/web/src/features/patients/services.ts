import { api } from '../../shared/lib/api';
import type { Patient, PatientInput } from './types';
export const patientsService = {
  me: (signal?: AbortSignal) => api<Patient>('/patients/me', { signal }),
  update: (body: PatientInput) => api<Patient>('/patients/me', { method: 'PATCH', body }),
};
