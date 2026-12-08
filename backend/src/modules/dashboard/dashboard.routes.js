const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const roleMiddleware = require('../../middleware/role');
const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const Follow = require('../follows/follow.model');
const Post = require('../community/post.model');
const Team = require('../teams/team.model');
const Project = require('../projects/project.model');
const Task = require('../tasks/task.model');
const Notification = require('../notifications/notification.model');
const Review = require('../reviews/review.model');
const User = require('../users/user.model');

const router = express.Router();

router.use(authMiddleware);

router.get(
  '/student',
  asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const myTeams = await Team.find({ members: userId }).select('_id');
    const teamIds = myTeams.map((t) => t._id);

    const [
      followers,
      following,
      posts,
      projectsCount,
      tasksPending,
      unreadNotifications,
      recentProjects,
    ] = await Promise.all([
      Follow.countDocuments({ followingId: userId }),
      Follow.countDocuments({ followerId: userId }),
      Post.countDocuments({ authorId: userId }),
      Project.countDocuments({
        $or: [{ ownerId: userId }, { teamId: { $in: teamIds } }],
      }),
      Task.countDocuments({
        assignedTo: userId,
        status: { $ne: 'COMPLETED' },
      }),
      Notification.countDocuments({ recipientId: userId, isRead: false }),
      Project.find({
        $or: [{ ownerId: userId }, { teamId: { $in: teamIds } }],
      })
        .populate('teamId', 'name')
        .sort({ updatedAt: -1 })
        .limit(5),
    ]);

    return sendSuccess(res, 200, 'Dashboard fetched successfully', {
      followers,
      following,
      posts,
      teams: myTeams.length,
      projects: projectsCount,
      tasksPending,
      unreadNotifications,
      recentProjects,
    });
  })
);

router.get(
  '/mentor',
  roleMiddleware('MENTOR', 'ADMIN'),
  asyncHandler(async (req, res) => {
    const [
      submittedCount,
      approvedCount,
      changesRequiredCount,
      totalReviews,
      recentQueue,
    ] = await Promise.all([
      Project.countDocuments({ status: 'SUBMITTED' }),
      Project.countDocuments({ status: { $in: ['APPROVED', 'COMPLETED'] } }),
      Project.countDocuments({ status: 'CHANGES_REQUIRED' }),
      Review.countDocuments({ mentorId: req.user._id }),
      Project.find({ status: 'SUBMITTED' })
        .populate('teamId', 'name members')
        .populate('ownerId', 'name email profileImage')
        .sort({ updatedAt: -1 })
        .limit(8),
    ]);

    return sendSuccess(res, 200, 'Mentor dashboard fetched successfully', {
      submittedCount,
      approvedCount,
      changesRequiredCount,
      totalReviews,
      recentQueue,
    });
  })
);

router.get(
  '/admin',
  roleMiddleware('ADMIN'),
  asyncHandler(async (req, res) => {
    const [
      usersCount,
      studentsCount,
      mentorsCount,
      teamsCount,
      projectsCount,
      postsCount,
      pendingReviewsCount,
      recentUsers,
      recentProjects,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'STUDENT' }),
      User.countDocuments({ role: 'MENTOR' }),
      Team.countDocuments(),
      Project.countDocuments(),
      Post.countDocuments(),
      Project.countDocuments({ status: 'SUBMITTED' }),
      User.find().select('-password').sort({ createdAt: -1 }).limit(6),
      Project.find().populate('teamId', 'name').sort({ updatedAt: -1 }).limit(6),
    ]);

    return sendSuccess(res, 200, 'Admin dashboard fetched successfully', {
      usersCount,
      studentsCount,
      mentorsCount,
      teamsCount,
      projectsCount,
      postsCount,
      pendingReviewsCount,
      recentUsers,
      recentProjects,
    });
  })
);

module.exports = router;
