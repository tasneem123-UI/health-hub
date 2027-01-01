import type { Membership } from '../organizations/types';
export type AccountType = 'PATIENT' | 'PROVIDER';
export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  accountType: AccountType;
}
export interface Session {
  user: User;
  memberships: Membership[];
}
export interface AuthResult {
  user: User;
  token: string;
}
export interface Credentials {
  email: string;
  password: string;
}
export interface Registration extends Credentials {
  name: string;
  phone: string;
  accountType: AccountType;
}
