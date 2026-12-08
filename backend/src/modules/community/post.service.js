const Post = require('./post.model');
const Comment = require('./comment.model');
const ApiError = require('../../utils/ApiError');
const { uploadFileToStorage } = require('../../config/cloudinary');
const { createNotification } = require('../notifications/notification.service');

function formatPostForViewer(post, viewerId) {
  const obj = post.toJSON ? post.toJSON() : { ...post };
  const likesArr = Array.isArray(obj.likes) ? obj.likes : [];
  obj.likedByMe = viewerId
    ? likesArr.some((id) => id.toString() === viewerId.toString())
    : false;
  delete obj.likes;
  return obj;
}

async function createPost(author, body, file, req) {
  if (!body.content || !String(body.content).trim()) {
    throw new ApiError(400, 'Post content is required');
  }

  let imageUrl = body.imageUrl || '';
  if (file) {
    const uploaded = await uploadFileToStorage(file, req);
    imageUrl = uploaded.url;
  }

  const post = await Post.create({
    authorId: author._id,
    content: String(body.content).trim(),
    imageUrl,
  });

  const populated = await Post.findById(post._id).populate(
    'authorId',
    'name email profileImage role'
  );
  return formatPostForViewer(populated, author._id);
}

async function getPosts(viewerId, query = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 50);
  const skip = (page - 1) * limit;

  const filter = {};
  if (query.authorId) {
    filter.authorId = query.authorId;
  }

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .populate('authorId', 'name email profileImage role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Post.countDocuments(filter),
  ]);

  return {
    posts: posts.map((p) => formatPostForViewer(p, viewerId)),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

async function getPostById(postId, viewerId) {
  const post = await Post.findById(postId).populate(
    'authorId',
    'name email profileImage role'
  );
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }
  return formatPostForViewer(post, viewerId);
}

async function updatePost(postId, actor, body) {
  const post = await Post.findById(postId);
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }
  if (post.authorId.toString() !== actor._id.toString() && actor.role !== 'ADMIN') {
    throw new ApiError(403, 'Forbidden: You can only edit your own post');
  }

  if (body.content !== undefined) {
    if (!String(body.content).trim()) {
      throw new ApiError(400, 'Post content cannot be empty');
    }
    post.content = String(body.content).trim();
  }
  if (body.imageUrl !== undefined) {
    post.imageUrl = body.imageUrl;
  }

  await post.save();
  const populated = await Post.findById(post._id).populate(
    'authorId',
    'name email profileImage role'
  );
  return formatPostForViewer(populated, actor._id);
}

async function deletePost(postId, actor) {
  const post = await Post.findById(postId);
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }
  if (post.authorId.toString() !== actor._id.toString() && actor.role !== 'ADMIN') {
    throw new ApiError(403, 'Forbidden: You can only delete your own post');
  }

  await Comment.deleteMany({ postId: post._id });
  await post.deleteOne();
  return { id: postId, deleted: true };
}

async function likePost(postId, actor) {
  const post = await Post.findById(postId);
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  const alreadyLiked = post.likes.some(
    (id) => id.toString() === actor._id.toString()
  );
  if (!alreadyLiked) {
    post.likes.push(actor._id);
    post.likesCount = post.likes.length;
    await post.save();

    if (post.authorId.toString() !== actor._id.toString()) {
      await createNotification({
        recipientId: post.authorId,
        type: 'LIKE',
        message: `${actor.name} liked your post.`,
        relatedId: post._id,
      });
    }
  }

  return { likesCount: post.likesCount, likedByMe: true };
}

async function unlikePost(postId, actor) {
  const post = await Post.findById(postId);
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  post.likes = post.likes.filter((id) => id.toString() !== actor._id.toString());
  post.likesCount = post.likes.length;
  await post.save();

  return { likesCount: post.likesCount, likedByMe: false };
}

async function addComment(postId, actor, body) {
  if (!body.content || !String(body.content).trim()) {
    throw new ApiError(400, 'Comment content is required');
  }

  const post = await Post.findById(postId);
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  const comment = await Comment.create({
    postId,
    authorId: actor._id,
    content: String(body.content).trim(),
  });

  post.commentsCount = await Comment.countDocuments({ postId });
  await post.save();

  if (post.authorId.toString() !== actor._id.toString()) {
    await createNotification({
      recipientId: post.authorId,
      type: 'COMMENT',
      message: `${actor.name} commented on your post.`,
      relatedId: post._id,
    });
  }

  return Comment.findById(comment._id).populate(
    'authorId',
    'name email profileImage role'
  );
}

async function getComments(postId) {
  const post = await Post.findById(postId);
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }
  return Comment.find({ postId })
    .populate('authorId', 'name email profileImage role')
    .sort({ createdAt: 1 });
}

async function deleteComment(commentId, actor) {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, 'Comment not found');
  }

  const post = await Post.findById(comment.postId);
  const isOwner = comment.authorId.toString() === actor._id.toString();
  const isPostOwner = post && post.authorId.toString() === actor._id.toString();
  if (!isOwner && !isPostOwner && actor.role !== 'ADMIN') {
    throw new ApiError(403, 'Forbidden: Not authorized to delete this comment');
  }

  await comment.deleteOne();
  if (post) {
    post.commentsCount = await Comment.countDocuments({ postId: post._id });
    await post.save();
  }
  return { id: commentId, deleted: true };
}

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
