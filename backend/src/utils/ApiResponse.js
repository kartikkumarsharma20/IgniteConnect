/**
 * Send a consistent success JSON response matching the IgniteHub API contract.
 */
function sendSuccess(res, statusCode = 200, message = 'Success', data = null) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

module.exports = { sendSuccess };
