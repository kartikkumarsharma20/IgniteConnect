const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const controller = require('./task.controller');

const router = express.Router();

router.use(authMiddleware);

router.get('/:id', controller.getTaskById);
router.put('/:id', controller.updateTask);
router.delete('/:id', controller.deleteTask);
router.put('/:id/status', controller.updateTaskStatus);
router.put('/:id/assign', controller.assignTask);

module.exports = router;
