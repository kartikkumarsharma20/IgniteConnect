const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const controller = require('./chat.controller');

const router = express.Router();

router.use(authMiddleware);
router.delete('/:id', controller.deleteMessage);

module.exports = router;
