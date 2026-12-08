const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const userController = require('./user.controller');
const followController = require('../follows/follow.controller');

const router = express.Router();

router.use(authMiddleware);

router.get('/me', userController.getMe);
router.put('/me', userController.updateMe);

router.post('/:userId/follow', followController.follow);
router.delete('/:userId/unfollow', followController.unfollow);
router.get('/:userId/followers', followController.getFollowers);
router.get('/:userId/following', followController.getFollowing);
router.get('/:userId/follow-status', followController.getFollowStatus);

router.get('/', userController.getUsers);
router.get('/:id', userController.getUserById);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;
