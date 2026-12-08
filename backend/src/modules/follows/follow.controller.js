const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const followService = require('./follow.service');

const follow = asyncHandler(async (req, res) => {
  const result = await followService.followUser(req.user, req.params.userId);
  return sendSuccess(res, 200, 'User followed successfully', result);
});

const unfollow = asyncHandler(async (req, res) => {
  const result = await followService.unfollowUser(req.user._id, req.params.userId);
  return sendSuccess(res, 200, 'User unfollowed successfully', result);
});

const getFollowers = asyncHandler(async (req, res) => {
  const followers = await followService.getFollowers(req.params.userId);
  return sendSuccess(res, 200, 'Followers fetched successfully', followers);
});

const getFollowing = asyncHandler(async (req, res) => {
  const following = await followService.getFollowing(req.params.userId);
  return sendSuccess(res, 200, 'Following fetched successfully', following);
});

const getFollowStatus = asyncHandler(async (req, res) => {
  const status = await followService.getFollowStatus(req.user._id, req.params.userId);
  return sendSuccess(res, 200, 'Follow status fetched successfully', status);
});

module.exports = {
  follow,
  unfollow,
  getFollowers,
  getFollowing,
  getFollowStatus,
};
