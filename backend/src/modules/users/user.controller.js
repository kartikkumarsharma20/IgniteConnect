const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const userService = require('./user.service');

const getMe = asyncHandler(async (req, res) => {
  const profile = await userService.getUserWithStats(req.user._id, req.user._id);
  return sendSuccess(res, 200, 'Current user fetched successfully', profile);
});

const updateMe = asyncHandler(async (req, res) => {
  const profile = await userService.updateOwnProfile(req.user._id, req.body);
  return sendSuccess(res, 200, 'Profile updated successfully', profile);
});

const getUsers = asyncHandler(async (req, res) => {
  const users = await userService.listUsers(req.query);
  return sendSuccess(res, 200, 'Users fetched successfully', users);
});

const getUserById = asyncHandler(async (req, res) => {
  const profile = await userService.getUserWithStats(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'User profile fetched successfully', profile);
});

const updateUser = asyncHandler(async (req, res) => {
  const updated = await userService.updateUserById(req.params.id, req.user, req.body);
  return sendSuccess(res, 200, 'User updated successfully', updated);
});

const deleteUser = asyncHandler(async (req, res) => {
  const result = await userService.deleteUserById(req.params.id, req.user);
  return sendSuccess(res, 200, 'User deleted successfully', result);
});

module.exports = {
  getMe,
  updateMe,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
};
