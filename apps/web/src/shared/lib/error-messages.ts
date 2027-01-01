import type { MessageKey, Translate } from '../i18n/config';

type ErrorMessageKey = Extract<MessageKey, `errors.${string}`>;
// Keep API messages stable; translate at render time so visible errors follow the selected language.
const errorKeys: Record<string, ErrorMessageKey> = {
  'Invalid credentials': 'errors.credentials',
  'Email already used': 'errors.emailUsed',
  'Invalid token': 'errors.expired',
  'No token': 'errors.signIn',
  'Not a member': 'errors.notMember',
  'Insufficient role': 'errors.role',
  'Slot unavailable or already booked': 'errors.slotUnavailable',
  'Invalid appointment status transition': 'errors.statusTransition',
  'Appointment changed; refresh and try again': 'errors.appointmentChanged',
  'Doctor does not belong to this organization': 'errors.doctorOrganization',
  'User not found': 'errors.userMissing',
  'Cannot remove or change the owner or your own membership': 'errors.protectedMembership',
  'Server error': 'errors.server',
  'Name, valid email and a password of at least 8 characters are required': 'errors.registration',
  'Provide 1–100 future slots with endAt after startAt': 'errors.invalidSlots',
  'Appointment not found': 'errors.missingAppointment',
  'Invalid time range': 'errors.slotRange',
  'errors.slotRange': 'errors.slotRange',
  'errors.network': 'errors.network',
  'errors.request': 'errors.request',
};

export function errorMessage(message: string | undefined, t: Translate): string {
  if (!message) return t('errors.request');
  const key = Object.hasOwn(errorKeys, message) ? errorKeys[message] : undefined;
  return key ? t(key) : message;
}
