const jwt = require('jsonwebtoken');
const User = require('../users/user.model');
const chatService = require('./chat.service');

const onlineUsers = new Map(); // userId -> Set<socketId>

function addOnlineSocket(userId, socketId) {
  if (!onlineUsers.has(userId)) {
    onlineUsers.set(userId, new Set());
  }
  onlineUsers.get(userId).add(socketId);
}

function removeOnlineSocket(userId, socketId) {
  const sockets = onlineUsers.get(userId);
  if (!sockets) return false;
  sockets.delete(socketId);
  if (sockets.size === 0) {
    onlineUsers.delete(userId);
    return true;
  }
  return false;
}

/**
 * Initialize Socket.IO authentication and real-time chat events.
 */
function initSocket(io) {
  io.use(async (socket, next) => {
    try {
      const rawToken =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace('Bearer ', '');
      if (!rawToken) {
        return next(new Error('Unauthorized'));
      }

      const decoded = jwt.verify(
        rawToken,
        process.env.JWT_SECRET || 'ignitehub_dev_secret_key_change_in_production_2026'
      );
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return next(new Error('Unauthorized'));
      }

      socket.user = user;
      return next();
    } catch (err) {
      return next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    addOnlineSocket(userId, socket.id);

    io.emit('online', {
      userId,
      onlineUserIds: Array.from(onlineUsers.keys()),
    });

    socket.on('joinConversation', async ({ conversationId }) => {
      try {
        if (!conversationId) return;
        await chatService.ensureParticipant(conversationId, socket.user._id);
        socket.join(`conv:${conversationId}`);
      } catch (err) {
        socket.emit('chatError', { message: err.message });
      }
    });

    socket.on('sendMessage', async ({ conversationId, content, type, fileId }) => {
      try {
        if (!conversationId || !content) return;
        await chatService.sendMessage(
          conversationId,
          socket.user,
          { content, type, fileId },
          io
        );
      } catch (err) {
        socket.emit('chatError', { message: err.message });
      }
    });

    socket.on('typing', ({ conversationId }) => {
      if (!conversationId) return;
      socket.to(`conv:${conversationId}`).emit('typing', {
        conversationId,
        userId,
        name: socket.user.name,
      });
    });

    socket.on('stopTyping', ({ conversationId }) => {
      if (!conversationId) return;
      socket.to(`conv:${conversationId}`).emit('stopTyping', {
        conversationId,
        userId,
      });
    });

    socket.on('messageRead', async ({ conversationId }) => {
      try {
        if (!conversationId) return;
        await chatService.markMessagesRead(conversationId, socket.user._id);
        socket.to(`conv:${conversationId}`).emit('messageRead', {
          conversationId,
          userId,
        });
      } catch (err) {
        socket.emit('chatError', { message: err.message });
      }
    });

    socket.on('disconnect', () => {
      const wentOffline = removeOnlineSocket(userId, socket.id);
      if (wentOffline) {
        io.emit('offline', {
          userId,
          onlineUserIds: Array.from(onlineUsers.keys()),
        });
      }
    });
  });
}

module.exports = initSocket;
