import type { User } from '../auth/types';
export interface Patient {
  _id: string;
  userId: User;
  dateOfBirth?: string;
  gender?: 'MALE' | 'FEMALE';
  address?: string;
  bloodType?: string;
}
export interface PatientInput {
  dateOfBirth?: string;
  gender?: 'MALE' | 'FEMALE';
  address?: string;
  bloodType?: string;
}
