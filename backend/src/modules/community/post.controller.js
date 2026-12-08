const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const postService = require('./post.service');

const createPost = asyncHandler(async (req, res) => {
  const post = await postService.createPost(req.user, req.body, req.file, req);
  return sendSuccess(res, 201, 'Post created successfully', post);
});

const getPosts = asyncHandler(async (req, res) => {
  const result = await postService.getPosts(req.user._id, req.query);
  return sendSuccess(res, 200, 'Posts fetched successfully', result);
});

const getPostById = asyncHandler(async (req, res) => {
  const post = await postService.getPostById(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Post fetched successfully', post);
});

const updatePost = asyncHandler(async (req, res) => {
  const post = await postService.updatePost(req.params.id, req.user, req.body);
  return sendSuccess(res, 200, 'Post updated successfully', post);
});

const deletePost = asyncHandler(async (req, res) => {
  const result = await postService.deletePost(req.params.id, req.user);
  return sendSuccess(res, 200, 'Post deleted successfully', result);
});

const likePost = asyncHandler(async (req, res) => {
  const result = await postService.likePost(req.params.id, req.user);
  return sendSuccess(res, 200, 'Post liked successfully', result);
});

const unlikePost = asyncHandler(async (req, res) => {
  const result = await postService.unlikePost(req.params.id, req.user);
  return sendSuccess(res, 200, 'Post unliked successfully', result);
});

const addComment = asyncHandler(async (req, res) => {
  const comment = await postService.addComment(req.params.id, req.user, req.body);
  return sendSuccess(res, 201, 'Comment added successfully', comment);
});

const getComments = asyncHandler(async (req, res) => {
  const comments = await postService.getComments(req.params.id);
  return sendSuccess(res, 200, 'Comments fetched successfully', comments);
});

const deleteComment = asyncHandler(async (req, res) => {
  const result = await postService.deleteComment(req.params.id, req.user);
  return sendSuccess(res, 200, 'Comment deleted successfully', result);
});

module.exports = {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
  addComment,
  getComments,
  deleteComment,
};
