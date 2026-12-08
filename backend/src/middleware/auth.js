const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const User = require('../modules/users/user.model');

const tokenBlacklist = new Set();

function blacklistToken(token) {
  if (token) tokenBlacklist.add(token);
}

/**
 * Verify JWT Bearer token and attach safe user document to req.user.
 */
async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next(new ApiError(401, 'Unauthorized: Missing Bearer token'));
    }

    const token = authHeader.split(' ')[1];
    if (!token || tokenBlacklist.has(token)) {
      return next(new ApiError(401, 'Unauthorized: Invalid or expired token'));
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'ignitehub_dev_secret_key_change_in_production_2026'
    );

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return next(new ApiError(401, 'Unauthorized: User not found'));
    }

    req.user = user;
    req.token = token;
    return next();
  } catch (err) {
    return next(new ApiError(401, 'Unauthorized: Invalid or expired token'));
  }
}

module.exports = {
  authMiddleware,
  blacklistToken,
};
