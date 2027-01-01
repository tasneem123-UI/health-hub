const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Patient = require('../models/Patient');
const { signToken } = require('../utils/token');

function publicUser(user) {
  const { password, ...safe } = user.toObject();
  return safe;
}

async function register({ name, email, phone, password, accountType = 'PATIENT' }) {
  if (
    !name?.trim() ||
    !email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== 'string' ||
    password.length < 8
  )
    throw new Error('Name, valid email and a password of at least 8 characters are required');
  if (!['PATIENT', 'PROVIDER'].includes(accountType)) throw new Error('Invalid account type');
  email = email.trim().toLowerCase();
  if (await User.findOne({ email })) throw new Error('Email already used');
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, phone, password: hash, accountType });

  if (accountType === 'PATIENT') await Patient.create({ userId: user._id });

  return { user: publicUser(user), token: signToken(user) };
}

async function login({ email, password }) {
  if (typeof email !== 'string' || typeof password !== 'string')
    throw new Error('Invalid credentials');
  email = email.trim().toLowerCase();
  const user = await User.findOne({ email });
  if (!user) throw new Error('Invalid credentials');
  if (!(await bcrypt.compare(password, user.password))) throw new Error('Invalid credentials');
  return { user: publicUser(user), token: signToken(user) };
}

module.exports = { register, login };
