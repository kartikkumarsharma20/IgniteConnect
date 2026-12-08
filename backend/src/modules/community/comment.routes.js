const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const controller = require('./post.controller');

const router = express.Router();

router.use(authMiddleware);
router.delete('/:id', controller.deleteComment);

module.exports = router;
