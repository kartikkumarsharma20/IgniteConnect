const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const roleMiddleware = require('../../middleware/role');
const controller = require('./review.controller');

const router = express.Router();

router.get(
  '/projects',
  authMiddleware,
  roleMiddleware('MENTOR', 'ADMIN'),
  controller.getMentorProjects
);

module.exports = router;
