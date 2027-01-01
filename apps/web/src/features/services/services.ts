import { api } from '../../shared/lib/api';
export interface MedicalService {
  _id: string;
  name: string;
  organizationId: string;
}
export const medicalServicesService = {
  list: (id: string, signal?: AbortSignal) =>
    api<MedicalService[]>(`/organizations/${id}/services`, { signal }),
  create: (id: string, name: string) =>
    api<MedicalService>(`/organizations/${id}/services`, { method: 'POST', body: { name } }),
};
