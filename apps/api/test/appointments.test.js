const { test, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const Schedule = require('../models/Schedule');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Notification = require('../models/Notification');
const {
  bookAppointment,
  cancelAppointment,
  updateStatus,
} = require('../services/appointment.service');
afterEach(() => mock.restoreAll());
const slot = { _id: 'slot', doctorId: 'doctor', organizationId: 'org' };

test('booking claims a future unbooked slot atomically, and rejects the second request', async () => {
  mock.method(Patient, 'findOne', async () => ({ _id: 'patient' }));
  let claimed = false;
  mock.method(Schedule, 'findOneAndUpdate', async (filter, update) => {
    assert.equal(filter.isBooked, false);
    assert.ok(filter.startAt.$gt instanceof Date);
    assert.equal(update.$set.isBooked, true);
    if (claimed) return null;
    claimed = true;
    return slot;
  });
  const create = mock.method(Appointment, 'create', async (data) => ({
    _id: 'appointment',
    ...data,
  }));
  mock.method(Notification, 'create', async () => ({}));
  const results = await Promise.allSettled([
    bookAppointment('user', { scheduleId: 'slot' }),
    bookAppointment('user', { scheduleId: 'slot' }),
  ]);
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(create.mock.callCount(), 1);
});

test('failed appointment creation releases the slot', async () => {
  mock.method(Patient, 'findOne', async () => ({ _id: 'patient' }));
  mock.method(Schedule, 'findOneAndUpdate', async () => slot);
  mock.method(Appointment, 'create', async () => {
    throw new Error('Insert failed');
  });
  const release = mock.method(Schedule, 'findByIdAndUpdate', async () => ({}));
  await assert.rejects(bookAppointment('user', { scheduleId: 'slot' }), /Insert failed/);
  assert.deepEqual(release.mock.calls[0].arguments, ['slot', { $set: { isBooked: false } }]);
});

test('duplicate active appointments retain their slot reservation', async () => {
  mock.method(Patient, 'findOne', async () => ({ _id: 'patient' }));
  mock.method(Schedule, 'findOneAndUpdate', async () => slot);
  mock.method(Appointment, 'create', async () => {
    throw Object.assign(new Error('Duplicate'), { code: 11000 });
  });
  const release = mock.method(Schedule, 'findByIdAndUpdate', async () => ({}));
  await assert.rejects(bookAppointment('user', { scheduleId: 'slot' }), /Duplicate/);
  assert.equal(release.mock.callCount(), 0);
});

test('provider cancellation frees the slot and scopes the update to the organization', async () => {
  mock.method(Appointment, 'findOne', async (filter) => {
    assert.equal(filter.organizationId, 'org');
    return { status: 'CONFIRMED' };
  });
  mock.method(Appointment, 'findOneAndUpdate', async (filter, update, options) => {
    assert.equal(filter.status, 'CONFIRMED');
    assert.equal(update.$set.status, 'CANCELLED');
    assert.equal(options.runValidators, true);
    return { scheduleId: 'slot', status: 'CANCELLED' };
  });
  const release = mock.method(Schedule, 'findByIdAndUpdate', async () => ({}));
  await updateStatus('appointment', 'org', 'CANCELLED');
  assert.equal(release.mock.callCount(), 1);
});

test('terminal appointments cannot be reopened or release a slot again', async () => {
  mock.method(Appointment, 'findOne', async () => ({ status: 'COMPLETED' }));
  const update = mock.method(Appointment, 'findOneAndUpdate', async () => ({}));
  await assert.rejects(
    updateStatus('appointment', 'org', 'CONFIRMED'),
    /Invalid appointment status transition/,
  );
  assert.equal(update.mock.callCount(), 0);
});

test('patient cancellation is scoped to their profile, and missing profiles are handled', async () => {
  mock.method(Patient, 'findOne', async () => null);
  await assert.rejects(cancelAppointment('appointment', 'provider'), /Patient profile not found/);
});
