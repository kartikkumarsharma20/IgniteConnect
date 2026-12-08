const User = require('./user.model');
const Follow = require('../follows/follow.model');
const Post = require('../community/post.model');
const ApiError = require('../../utils/ApiError');

function pickEditableProfileFields(body = {}) {
  const allowed = ['name', 'profileImage', 'bio', 'skills', 'github', 'linkedin', 'portfolio'];
  const updates = {};
  for (const key of allowed) {
    if (body[key] !== undefined) {
      updates[key] = body[key];
    }
  }
  if (typeof updates.skills === 'string') {
    updates.skills = updates.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return updates;
}

async function getUserWithStats(userId, viewerId = null) {
  const user = await User.findById(userId).select('-password');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const [followersCount, followingCount, postsCount, followDoc] = await Promise.all([
    Follow.countDocuments({ followingId: user._id }),
    Follow.countDocuments({ followerId: user._id }),
    Post.countDocuments({ authorId: user._id }),
    viewerId && viewerId.toString() !== user._id.toString()
      ? Follow.findOne({ followerId: viewerId, followingId: user._id })
      : null,
  ]);

  return {
    ...user.toJSON(),
    followersCount,
    followingCount,
    postsCount,
    isFollowing: Boolean(followDoc),
  };
}

async function listUsers(query = {}) {
  const filter = {};
  if (query.role) {
    filter.role = String(query.role).toUpperCase();
  }
  if (query.search) {
    const regex = new RegExp(String(query.search).trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { skills: regex }];
  }

  const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).limit(100);
  return users;
}

async function updateOwnProfile(userId, body) {
  const updates = pickEditableProfileFields(body);
  const user = await User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true,
  }).select('-password');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return getUserWithStats(user._id, userId);
}

async function updateUserById(targetId, actor, body) {
  if (actor.role !== 'ADMIN' && actor._id.toString() !== targetId) {
    throw new ApiError(403, 'Forbidden: You can only update your own profile');
  }

  const updates = pickEditableProfileFields(body);
  if (actor.role === 'ADMIN' && body.role) {
    updates.role = body.role;
  }

  const user = await User.findByIdAndUpdate(targetId, updates, {
    new: true,
    runValidators: true,
  }).select('-password');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return user;
}

async function deleteUserById(targetId, actor) {
  if (actor.role !== 'ADMIN' && actor._id.toString() !== targetId) {
    throw new ApiError(403, 'Forbidden: Only admins or the account owner can delete this user');
  }

  const user = await User.findByIdAndDelete(targetId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return { id: targetId, deleted: true };
}

module.exports = {
  getUserWithStats,
  listUsers,
  updateOwnProfile,
  updateUserById,
  deleteUserById,
};
