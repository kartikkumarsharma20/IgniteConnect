class ApiError extends Error {
  /**
   * Standard operational error for IgniteHub REST APIs.
   * @param {number} statusCode
   * @param {string} message
   * @param {*} error
   */
  constructor(statusCode, message, error = null) {
    super(message);
    this.statusCode = statusCode;
    this.error = error;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
