import type { Doctor } from '../doctors/types';
import type { Organization } from '../organizations/types';
import type { Schedule } from '../schedules/types';
export type AppointmentStatus =
  'REQUESTED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED' | 'NO_SHOW';
export interface Appointment {
  _id: string;
  doctorId: Doctor | null;
  organizationId: Organization | null;
  scheduleId: Schedule | null;
  status: AppointmentStatus;
  patientId: string | { _id: string; userId: { name: string } | null } | null;
}
