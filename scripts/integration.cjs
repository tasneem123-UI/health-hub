// A real MongoDB-backed flow, isolated from all development/production data.
const path = require('node:path');
process.env.MONGOMS_DOWNLOAD_DIR = path.resolve(__dirname, '../.cache/mongodb');
process.env.JWT_SECRET = 'integration-only-secret';
const assert = require('node:assert/strict');
const { MongoMemoryServer } = require('mongodb-memory-server-core');
const mongoose = require('mongoose');
const app = require('../apps/api/app');
const models = [
  'User',
  'Patient',
  'Organization',
  'OrganizationMember',
  'Doctor',
  'Department',
  'Specialty',
  'Service',
  'Schedule',
  'Appointment',
  'Notification',
].map((name) => require(`../apps/api/models/${name}`));
let mongo, server;
async function main() {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all(models.map((model) => model.init()));
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const origin = `http://127.0.0.1:${server.address().port}/api`;
  async function request(route, { token, body, method = 'GET', expected = 200 } = {}) {
    const response = await fetch(origin + route, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json();
    assert.equal(response.status, expected, `${method} ${route}: ${JSON.stringify(data)}`);
    return data;
  }
  const provider = await request('/auth/register', {
    method: 'POST',
    body: {
      name: 'Test Provider',
      email: 'provider@example.com',
      password: 'password123',
      accountType: 'PROVIDER',
    },
    expected: 201,
  });
  const patient = await request('/auth/register', {
    method: 'POST',
    body: { name: 'Test Patient', email: 'patient@example.com', password: 'password123' },
    expected: 201,
  });
  assert.equal('password' in provider.user, false);
  const org = await request('/organizations', {
    token: provider.token,
    method: 'POST',
    body: { name: 'Test Clinic', type: 'CLINIC' },
    expected: 201,
  });
  const me = await request('/auth/me', { token: provider.token });
  assert.equal(me.memberships[0].role, 'ADMIN');
  const doctor = await request(`/organizations/${org._id}/doctors`, {
    token: provider.token,
    method: 'POST',
    body: { name: 'Test Doctor', specialty: 'Cardiology' },
    expected: 201,
  });
  for (const resource of ['services', 'departments', 'specialties']) {
    await request(`/organizations/${org._id}/${resource}`, {
      token: provider.token,
      method: 'POST',
      body: { name: `Test ${resource}` },
      expected: 201,
    });
    assert.equal(
      (await request(`/organizations/${org._id}/${resource}`, { token: provider.token })).length,
      1,
    );
  }
  const tomorrow = Date.now() + 86_400_000;
  const slot = await request(`/organizations/${org._id}/schedules`, {
    token: provider.token,
    method: 'POST',
    body: {
      doctorId: doctor._id,
      startAt: new Date(tomorrow),
      endAt: new Date(tomorrow + 1_800_000),
    },
    expected: 201,
  });
  const available = `/organizations/${org._id}/doctors/${doctor._id}/available`;
  assert.equal((await request(available, { token: patient.token })).length, 1);
  const appointment = await request('/appointments', {
    token: patient.token,
    method: 'POST',
    body: { scheduleId: slot._id },
    expected: 201,
  });
  await request('/appointments', {
    token: patient.token,
    method: 'POST',
    body: { scheduleId: slot._id },
    expected: 400,
  });
  assert.equal((await request(available, { token: patient.token })).length, 0);
  const appointments = await request('/appointments/my', { token: patient.token });
  assert.equal(appointments[0].doctorId.name, 'Test Doctor');
  assert.equal(appointments[0].scheduleId._id, slot._id);
  assert.equal((await request('/notifications/my', { token: patient.token })).length, 1);
  await request(`/appointments/organization/${org._id}`, { token: patient.token, expected: 403 });
  const staffList = await request(`/appointments/organization/${org._id}`, {
    token: provider.token,
  });
  assert.equal(staffList[0].patientId.userId.name, 'Test Patient');
  await request(`/appointments/${org._id}/${appointment._id}/status`, {
    token: provider.token,
    method: 'PATCH',
    body: { status: 'CONFIRMED' },
  });
  await request(`/appointments/${appointment._id}/cancel`, {
    token: patient.token,
    method: 'PATCH',
  });
  assert.equal((await request(available, { token: patient.token })).length, 1);
  const second = await request('/appointments', {
    token: patient.token,
    method: 'POST',
    body: { scheduleId: slot._id },
    expected: 201,
  });
  await request(`/appointments/${org._id}/${second._id}/status`, {
    token: provider.token,
    method: 'PATCH',
    body: { status: 'CANCELLED' },
  });
  assert.equal((await request(available, { token: patient.token })).length, 1);
  await request('/patients/me', {
    token: patient.token,
    method: 'PATCH',
    body: { bloodType: 'A+', gender: 'FEMALE' },
  });
  assert.equal((await request('/patients/me', { token: patient.token })).bloodType, 'A+');
  await request(`/organizations/${org._id}/members/${me.memberships[0]._id}`, {
    token: provider.token,
    method: 'DELETE',
    expected: 400,
  });
  console.log(
    'PASS: registration, roles, organization resources, schedules, booking conflicts, populated appointments, notifications, cancellation, rebooking, profile and owner protection.',
  );
}
main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  });
