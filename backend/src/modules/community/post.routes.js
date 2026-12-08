const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const upload = require('../../middleware/upload');
const controller = require('./post.controller');

const router = express.Router();

router.use(authMiddleware);

router.post('/', upload.single('image'), controller.createPost);
router.get('/', controller.getPosts);
router.get('/:id', controller.getPostById);
router.put('/:id', controller.updatePost);
router.delete('/:id', controller.deletePost);
router.post('/:id/like', controller.likePost);
router.delete('/:id/like', controller.unlikePost);
router.post('/:id/comments', controller.addComment);
router.get('/:id/comments', controller.getComments);

module.exports = router;
