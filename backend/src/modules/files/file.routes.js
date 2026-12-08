const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const controller = require('./file.controller');

const router = express.Router();

router.use(authMiddleware);

router.get('/:id', controller.getFileById);
router.delete('/:id', controller.deleteFile);

module.exports = router;
