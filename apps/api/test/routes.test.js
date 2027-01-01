const { test, before, after, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');
const OrganizationMember = require('../models/OrganizationMember');
const Patient = require('../models/Patient');
let server, origin;
process.env.JWT_SECRET = 'test-only-route-secret';
before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise((resolve) => server.close(resolve)));
afterEach(() => mock.restoreAll());
function headers(accountType = 'PATIENT') {
  return {
    Authorization: `Bearer ${jwt.sign({ id: 'user', accountType }, process.env.JWT_SECRET)}`,
  };
}
test('all protected resource roots reject anonymous requests', async () => {
  for (const path of [
    '/api/auth/me',
    '/api/doctors',
    '/api/specialties',
    '/api/organizations',
    '/api/appointments/my',
    '/api/notifications/my',
    '/api/patients/me',
  ]) {
    assert.equal((await fetch(origin + path)).status, 401, path);
  }
});
test('session returns authoritative membership data and excludes passwords', async () => {
  mock.method(User, 'findById', () => ({
    select: async (fields) => {
      assert.equal(fields, '-password');
      return { _id: 'user' };
    },
  }));
  mock.method(OrganizationMember, 'find', () => ({
    populate: async () => [{ role: 'ADMIN', organizationId: { _id: 'org' } }],
  }));
  const response = await fetch(origin + '/api/auth/me', { headers: headers() });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).memberships[0].role, 'ADMIN');
});
test('providers cannot call patient appointment endpoint', async () => {
  assert.equal(
    (await fetch(origin + '/api/appointments/my', { headers: headers('PROVIDER') })).status,
    403,
  );
});
test('patient appointment endpoint handles a missing profile', async () => {
  mock.method(Patient, 'findOne', async () => null);
  assert.equal((await fetch(origin + '/api/appointments/my', { headers: headers() })).status, 404);
});
test('nonmembers cannot list organization appointments', async () => {
  mock.method(OrganizationMember, 'findOne', async () => null);
  assert.equal(
    (await fetch(origin + '/api/appointments/organization/org', { headers: headers() })).status,
    403,
  );
});
test('nurses cannot update appointment statuses', async () => {
  mock.method(OrganizationMember, 'findOne', async () => ({ role: 'NURSE' }));
  const response = await fetch(origin + '/api/appointments/org/appointment/status', {
    method: 'PATCH',
    headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'CONFIRMED' }),
  });
  assert.equal(response.status, 403);
});
test('health check and Swagger work without a database connection', async () => {
  assert.deepEqual(await (await fetch(origin)).json(), { ok: true });
  assert.equal((await fetch(origin + '/api-docs/')).status, 200);
});
