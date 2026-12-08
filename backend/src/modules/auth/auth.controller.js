const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const authService = require('./auth.service');

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  return sendSuccess(res, 201, 'User registered successfully', result);
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  return sendSuccess(res, 200, 'Login successful', result);
});

const logout = asyncHandler(async (req, res) => {
  const result = await authService.logout(req.token);
  return sendSuccess(res, 200, 'Logged out successfully', result);
});

module.exports = {
  register,
  login,
  logout,
};
