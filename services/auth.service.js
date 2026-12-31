const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Patient = require("../models/Patient");
const { signToken } = require("../utils/token");

async function register({ name, email, phone, password, accountType }) {
  if (await User.findOne({ email })) throw new Error("Email already used");
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, phone, password: hash, accountType });

  if (accountType === "PATIENT") await Patient.create({ userId: user._id });

  return { user, token: signToken(user) };
}

async function login({ email, password }) {
  const user = await User.findOne({ email });
  if (!user) throw new Error("Invalid credentials");
  if (!(await bcrypt.compare(password, user.password))) throw new Error("Invalid credentials");
  return { user, token: signToken(user) };
}

module.exports = { register, login };