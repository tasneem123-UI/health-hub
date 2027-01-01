import type { SlotInput } from './types';

export function buildSlotRange(
  startAt: string,
  endAt: string,
  durationMinutes: number,
  now = Date.now(),
): Omit<SlotInput, 'doctorId'>[] {
  const start = new Date(startAt).getTime();
  const end = new Date(endAt).getTime();
  const duration = durationMinutes * 60_000;
  const count = (end - start) / duration;
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start <= now ||
    !Number.isInteger(durationMinutes) ||
    durationMinutes < 5 ||
    durationMinutes > 240 ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 100
  ) {
    throw new Error('errors.slotRange');
  }
  return Array.from({ length: count }, (_, index) => ({
    startAt: new Date(start + duration * index).toISOString(),
    endAt: new Date(start + duration * (index + 1)).toISOString(),
  }));
}
