const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const controller = require('./chat.controller');

const router = express.Router();

router.use(authMiddleware);

router.post('/', controller.createOrGetConversation);
router.get('/', controller.getConversations);
router.get('/:id/messages', controller.getMessages);
router.post('/:id/messages', controller.postMessage);

module.exports = router;
