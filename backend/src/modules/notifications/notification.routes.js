const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const controller = require('./notification.controller');

const router = express.Router();

router.use(authMiddleware);
router.get('/', controller.getNotifications);
router.put('/read-all', controller.markAllRead);
router.put('/:id/read', controller.markOneRead);

module.exports = router;
