const { test, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const User = require('../models/User');
const Patient = require('../models/Patient');
const bcrypt = require('bcryptjs');
const { register, login } = require('../services/auth.service');
process.env.JWT_SECRET = 'test-only-auth-secret';
afterEach(() => mock.restoreAll());
test('registration defaults to patient, creates the profile and never returns the password hash', async () => {
  mock.method(User, 'findOne', async (filter) => {
    assert.equal(filter.email, 'patient@example.com');
    return null;
  });
  mock.method(bcrypt, 'hash', async () => 'hashed-value');
  mock.method(User, 'create', async (data) => ({
    _id: 'user',
    ...data,
    toObject: () => ({ _id: 'user', ...data }),
  }));
  const profile = mock.method(Patient, 'create', async () => ({}));
  const result = await register({
    name: 'Patient',
    email: 'Patient@Example.com',
    password: 'password123',
  });
  assert.equal(result.user.accountType, 'PATIENT');
  assert.equal('password' in result.user, false);
  assert.equal(profile.mock.callCount(), 1);
  assert.ok(result.token);
});
test('login normalizes the email and excludes password from the response', async () => {
  mock.method(User, 'findOne', async (filter) => {
    assert.equal(filter.email, 'patient@example.com');
    return {
      _id: 'user',
      accountType: 'PATIENT',
      password: 'hashed',
      toObject: () => ({ _id: 'user', password: 'hashed', name: 'Patient' }),
    };
  });
  mock.method(bcrypt, 'compare', async () => true);
  const result = await login({ email: 'Patient@Example.com ', password: 'password123' });
  assert.equal('password' in result.user, false);
});
test('registration rejects unsupported account types before creating a user', async () => {
  await assert.rejects(
    register({
      name: 'Name',
      email: 'name@example.com',
      password: 'password123',
      accountType: 'ADMIN',
    }),
    /Invalid account type/,
  );
});
