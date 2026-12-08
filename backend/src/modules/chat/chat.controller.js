const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const chatService = require('./chat.service');

const createOrGetConversation = asyncHandler(async (req, res) => {
  const conversation = await chatService.getOrCreateConversation(req.user, req.body);
  return sendSuccess(res, 200, 'Conversation ready', conversation);
});

const getConversations = asyncHandler(async (req, res) => {
  const conversations = await chatService.getUserConversations(req.user._id);
  return sendSuccess(res, 200, 'Conversations fetched successfully', conversations);
});

const getMessages = asyncHandler(async (req, res) => {
  const messages = await chatService.getMessages(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Messages fetched successfully', messages);
});

const postMessage = asyncHandler(async (req, res) => {
  const io = req.app.get('io');
  const message = await chatService.sendMessage(
    req.params.id,
    req.user,
    req.body,
    io
  );
  return sendSuccess(res, 201, 'Message sent successfully', message);
});

const deleteMessage = asyncHandler(async (req, res) => {
  const result = await chatService.deleteMessage(req.params.id, req.user);
  return sendSuccess(res, 200, 'Message deleted successfully', result);
});

module.exports = {
  createOrGetConversation,
  getConversations,
  getMessages,
  postMessage,
  deleteMessage,
};
