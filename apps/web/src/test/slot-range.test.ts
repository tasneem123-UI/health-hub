import { it, expect } from 'vitest';
import { buildSlotRange } from '../features/schedules/slot-range';
const now = new Date('2028-01-01T00:00:00Z').getTime();
it('converts an offset session to contiguous UTC slots without losing minutes', () => {
  const slots = buildSlotRange('2028-01-02T09:00:00+02:00', '2028-01-02T10:00:00+02:00', 30, now);
  expect(slots).toEqual([
    { startAt: '2028-01-02T07:00:00.000Z', endAt: '2028-01-02T07:30:00.000Z' },
    { startAt: '2028-01-02T07:30:00.000Z', endAt: '2028-01-02T08:00:00.000Z' },
  ]);
});
it('rejects partial periods instead of silently dropping the remaining time', () => {
  expect(() => buildSlotRange('2028-01-02T09:00:00Z', '2028-01-02T10:15:00Z', 30, now)).toThrow();
});
it('rejects past sessions, invalid dates and invalid durations', () => {
  expect(() => buildSlotRange('2027-01-02', '2027-01-03', 30, now)).toThrow();
  expect(() => buildSlotRange('invalid', '2028-01-03', 30, now)).toThrow();
  expect(() => buildSlotRange('2028-01-02', '2028-01-03', 0, now)).toThrow();
});
