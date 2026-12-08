const Follow = require('./follow.model');
const User = require('../users/user.model');
const ApiError = require('../../utils/ApiError');
const { createNotification } = require('../notifications/notification.service');

async function followUser(follower, targetUserId) {
  if (follower._id.toString() === targetUserId) {
    throw new ApiError(400, 'You cannot follow yourself');
  }

  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new ApiError(404, 'Target user not found');
  }

  const existing = await Follow.findOne({
    followerId: follower._id,
    followingId: targetUserId,
  });
  if (existing) {
    throw new ApiError(409, 'You are already following this user');
  }

  await Follow.create({
    followerId: follower._id,
    followingId: targetUserId,
  });

  await createNotification({
    recipientId: targetUser._id,
    type: 'FOLLOW',
    message: `${follower.name} started following you.`,
    relatedId: follower._id,
  });

  return { following: true };
}

async function unfollowUser(followerId, targetUserId) {
  const deleted = await Follow.findOneAndDelete({
    followerId,
    followingId: targetUserId,
  });
  if (!deleted) {
    throw new ApiError(404, 'Follow relationship not found');
  }
  return { following: false };
}

async function getFollowers(userId) {
  const records = await Follow.find({ followingId: userId })
    .populate('followerId', 'name email profileImage bio role skills')
    .sort({ createdAt: -1 });
  return records.map((r) => r.followerId).filter(Boolean);
}

async function getFollowing(userId) {
  const records = await Follow.find({ followerId: userId })
    .populate('followingId', 'name email profileImage bio role skills')
    .sort({ createdAt: -1 });
  return records.map((r) => r.followingId).filter(Boolean);
}

async function getFollowStatus(viewerId, targetUserId) {
  const existing = await Follow.findOne({
    followerId: viewerId,
    followingId: targetUserId,
  });
  return { following: Boolean(existing) };
}

module.exports = {
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  getFollowStatus,
};
