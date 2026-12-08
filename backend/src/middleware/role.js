const ApiError = require('../utils/ApiError');

/**
 * Restrict route access to users matching one of the allowed roles.
 * Usage: roleMiddleware('MENTOR', 'ADMIN')
 */
function roleMiddleware(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Unauthorized'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, `Forbidden: Requires role ${allowedRoles.join(' or ')}`)
      );
    }
    return next();
  };
}

module.exports = roleMiddleware;
