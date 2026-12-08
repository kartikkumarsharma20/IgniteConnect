const Notification = require('./notification.model');
const ApiError = require('../../utils/ApiError');

/**
 * Create an in-app notification for a recipient (safe no-op if recipient === actor).
 */
async function createNotification({ recipientId, type, message, relatedId = null }) {
  if (!recipientId) return null;
  return Notification.create({
    recipientId,
    type,
    message,
    relatedId,
  });
}

async function getUserNotifications(userId, query = {}) {
  const limit = Math.min(Number(query.limit) || 30, 100);
  const notifications = await Notification.find({ recipientId: userId })
    .sort({ createdAt: -1 })
    .limit(limit);
  const unreadCount = await Notification.countDocuments({
    recipientId: userId,
    isRead: false,
  });
  return { notifications, unreadCount };
}

async function markAsRead(notificationId, userId) {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, recipientId: userId },
    { isRead: true },
    { new: true }
  );
  if (!notification) {
    throw new ApiError(404, 'Notification not found');
  }
  return notification;
}

async function markAllAsRead(userId) {
  await Notification.updateMany(
    { recipientId: userId, isRead: false },
    { isRead: true }
  );
  return { markedAllRead: true };
}

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
};
