const Conversation = require('./conversation.model');
const Message = require('./message.model');
const Team = require('../teams/team.model');
const User = require('../users/user.model');
const ApiError = require('../../utils/ApiError');
const { createNotification } = require('../notifications/notification.service');

async function getOrCreateConversation(actor, body) {
  const type = body.type === 'TEAM' ? 'TEAM' : 'DIRECT';

  if (type === 'TEAM') {
    if (!body.teamId) {
      throw new ApiError(400, 'teamId is required for TEAM conversation');
    }
    const team = await Team.findById(body.teamId);
    if (!team) {
      throw new ApiError(404, 'Team not found');
    }
    const isMember = team.members.some(
      (id) => id.toString() === actor._id.toString()
    );
    if (!isMember) {
      throw new ApiError(403, 'Forbidden: Only team members can access team chat');
    }

    let conv = await Conversation.findOne({ type: 'TEAM', teamId: team._id })
      .populate('participants', 'name email profileImage role')
      .populate('teamId', 'name');
    if (!conv) {
      conv = await Conversation.create({
        type: 'TEAM',
        teamId: team._id,
        participants: team.members,
      });
      conv = await Conversation.findById(conv._id)
        .populate('participants', 'name email profileImage role')
        .populate('teamId', 'name');
    }
    return conv;
  }

  const targetId = body.participantId || body.recipientId;
  if (!targetId) {
    throw new ApiError(400, 'participantId is required for DIRECT conversation');
  }
  if (targetId.toString() === actor._id.toString()) {
    throw new ApiError(400, 'Cannot start a conversation with yourself');
  }

  const targetUser = await User.findById(targetId);
  if (!targetUser) {
    throw new ApiError(404, 'Recipient user not found');
  }

  let conv = await Conversation.findOne({
    type: 'DIRECT',
    participants: { $all: [actor._id, targetUser._id], $size: 2 },
  }).populate('participants', 'name email profileImage role');

  if (!conv) {
    conv = await Conversation.create({
      type: 'DIRECT',
      participants: [actor._id, targetUser._id],
    });
    conv = await Conversation.findById(conv._id).populate(
      'participants',
      'name email profileImage role'
    );
  }
  return conv;
}

async function getUserConversations(userId) {
  return Conversation.find({ participants: userId })
    .populate('participants', 'name email profileImage role')
    .populate('teamId', 'name')
    .sort({ lastMessageAt: -1 });
}

async function ensureParticipant(conversationId, userId) {
  const conv = await Conversation.findById(conversationId);
  if (!conv) {
    throw new ApiError(404, 'Conversation not found');
  }
  const isParticipant = conv.participants.some(
    (id) => id.toString() === userId.toString()
  );
  if (!isParticipant) {
    throw new ApiError(403, 'Forbidden: Not a participant of this conversation');
  }
  return conv;
}

async function getMessages(conversationId, userId) {
  await ensureParticipant(conversationId, userId);
  return Message.find({ conversationId })
    .populate('senderId', 'name email profileImage role')
    .sort({ createdAt: 1 });
}

async function sendMessage(conversationId, sender, body, io = null) {
  if (!body.content || !String(body.content).trim()) {
    throw new ApiError(400, 'Message content is required');
  }

  const conv = await ensureParticipant(conversationId, sender._id);
  const message = await Message.create({
    conversationId,
    senderId: sender._id,
    type: ['TEXT', 'IMAGE', 'FILE'].includes(body.type) ? body.type : 'TEXT',
    content: String(body.content).trim(),
    fileId: body.fileId || null,
    readBy: [sender._id],
  });

  conv.lastMessage = message.content;
  conv.lastMessageAt = message.createdAt;
  await conv.save();

  const populated = await Message.findById(message._id).populate(
    'senderId',
    'name email profileImage role'
  );

  if (io) {
    io.to(`conv:${conversationId}`).emit('receiveMessage', populated.toJSON());
  }

  // Notify other participants
  const others = conv.participants.filter(
    (id) => id.toString() !== sender._id.toString()
  );
  await Promise.all(
    others.map((recipientId) =>
      createNotification({
        recipientId,
        type: 'CHAT',
        message: `New message from ${sender.name}: ${message.content.slice(0, 60)}`,
        relatedId: conv._id,
      })
    )
  );

  return populated;
}

async function deleteMessage(messageId, actor) {
  const message = await Message.findById(messageId);
  if (!message) {
    throw new ApiError(404, 'Message not found');
  }
  if (message.senderId.toString() !== actor._id.toString() && actor.role !== 'ADMIN') {
    throw new ApiError(403, 'Forbidden: You can only delete your own message');
  }
  await message.deleteOne();
  return { id: messageId, deleted: true };
}

async function markMessagesRead(conversationId, userId) {
  await ensureParticipant(conversationId, userId);
  await Message.updateMany(
    { conversationId, readBy: { $ne: userId } },
    { $addToSet: { readBy: userId } }
  );
  return { conversationId, userId };
}

module.exports = {
  getOrCreateConversation,
  getUserConversations,
  ensureParticipant,
  getMessages,
  sendMessage,
  deleteMessage,
  markMessagesRead,
};
