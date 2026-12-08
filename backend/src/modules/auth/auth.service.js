const jwt = require('jsonwebtoken');
const User = require('../users/user.model');
const ApiError = require('../../utils/ApiError');
const { blacklistToken } = require('../../middleware/auth');

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET || 'ignitehub_dev_secret_key_change_in_production_2026',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

async function register({ name, email, password, role }) {
  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email and password are required');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  // Public registration allows STUDENT or MENTOR; ADMIN must be provisioned securely
  const requestedRole = role ? String(role).toUpperCase() : 'STUDENT';
  if (requestedRole === 'ADMIN') {
    throw new ApiError(403, 'Cannot self-register with ADMIN role');
  }
  const safeRole = ['STUDENT', 'MENTOR'].includes(requestedRole) ? requestedRole : 'STUDENT';

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password,
    role: safeRole,
  });

  const token = signToken(user);
  return {
    token,
    user: user.toJSON(),
  };
}

async function login({ email, password }) {
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signToken(user);
  return {
    token,
    user: user.toJSON(),
  };
}

async function logout(token) {
  blacklistToken(token);
  return { loggedOut: true };
}

module.exports = {
  register,
  login,
  logout,
};
