import type { MessageKey } from '../../shared/i18n/config';
import type { User } from '../auth/types';
export type Role = 'ADMIN' | 'DOCTOR' | 'RECEPTIONIST' | 'NURSE' | 'ACCOUNTANT';
export interface Organization {
  _id: string;
  name: string;
  type: 'CLINIC' | 'HOSPITAL';
  ownerId: string;
}
export interface Membership {
  _id: string;
  role: Role;
  organizationId: Organization | null;
}
export interface Member {
  _id: string;
  role: Role;
  userId: User | null;
  organizationId: string;
}
export const roleMessageKeys = {
  ADMIN: 'roles.ADMIN',
  DOCTOR: 'roles.DOCTOR',
  RECEPTIONIST: 'roles.RECEPTIONIST',
  NURSE: 'roles.NURSE',
  ACCOUNTANT: 'roles.ACCOUNTANT',
} as const satisfies Record<Role, MessageKey>;
