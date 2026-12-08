const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const notificationService = require('./notification.service');

const getNotifications = asyncHandler(async (req, res) => {
  const data = await notificationService.getUserNotifications(req.user._id, req.query);
  return sendSuccess(res, 200, 'Notifications fetched successfully', data);
});

const markOneRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Notification marked as read', notification);
});

const markAllRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markAllAsRead(req.user._id);
  return sendSuccess(res, 200, 'All notifications marked as read', result);
});

module.exports = {
  getNotifications,
  markOneRead,
  markAllRead,
};
