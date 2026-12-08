const Review = require('./review.model');
const Project = require('../projects/project.model');
const Team = require('../teams/team.model');
const ApiError = require('../../utils/ApiError');
const { ensureTeamMember } = require('../projects/project.service');
const { createNotification } = require('../notifications/notification.service');

async function getMentorProjects(query = {}) {
  const filter = {};
  if (query.status && query.status !== 'ALL') {
    filter.status = String(query.status).toUpperCase();
  } else {
    filter.status = { $in: ['SUBMITTED', 'CHANGES_REQUIRED', 'APPROVED', 'COMPLETED'] };
  }

  return Project.find(filter)
    .populate({
      path: 'teamId',
      select: 'name description leaderId members',
      populate: { path: 'members', select: 'name email profileImage role' },
    })
    .populate('ownerId', 'name email profileImage role')
    .sort({ updatedAt: -1 });
}

async function getProjectReviews(projectId) {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }
  return Review.find({ projectId })
    .populate('mentorId', 'name email profileImage role')
    .sort({ reviewedAt: -1 });
}

async function createProjectReview(projectId, mentor, body) {
  if (!['MENTOR', 'ADMIN'].includes(mentor.role)) {
    throw new ApiError(403, 'Forbidden: Only mentors or admins can review projects');
  }

  const status = body.status ? String(body.status).toUpperCase() : '';
  if (!Review.REVIEW_STATUSES.includes(status)) {
    throw new ApiError(
      400,
      `Invalid review status. Allowed: ${Review.REVIEW_STATUSES.join(', ')}`
    );
  }
  if (!body.feedback || !String(body.feedback).trim()) {
    throw new ApiError(400, 'Review feedback is required');
  }

  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  const review = await Review.create({
    projectId: project._id,
    mentorId: mentor._id,
    status,
    feedback: String(body.feedback).trim(),
    reviewedAt: new Date(),
  });

  project.status = status;
  await project.save();

  const team = await Team.findById(project.teamId);
  const recipients = team ? team.members : [project.ownerId];
  await Promise.all(
    recipients.map((recipientId) =>
      createNotification({
        recipientId,
        type: 'MENTOR_REVIEW',
        message: `Your project "${project.name}" received a mentor review (${status}).`,
        relatedId: project._id,
      })
    )
  );

  return Review.findById(review._id).populate(
    'mentorId',
    'name email profileImage role'
  );
}

async function updateProjectStatus(projectId, actor, statusInput) {
  const status = statusInput ? String(statusInput).toUpperCase() : '';
  if (!Project.PROJECT_STATUSES.includes(status)) {
    throw new ApiError(
      400,
      `Invalid project status. Allowed: ${Project.PROJECT_STATUSES.join(', ')}`
    );
  }

  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  const isMentorOrAdmin = ['MENTOR', 'ADMIN'].includes(actor.role);
  if (['APPROVED', 'CHANGES_REQUIRED'].includes(status) && !isMentorOrAdmin) {
    throw new ApiError(
      403,
      'Forbidden: Students cannot approve or request changes on their own project'
    );
  }

  if (!isMentorOrAdmin) {
    await ensureTeamMember(project.teamId, actor);
    if (status === 'COMPLETED' && project.status !== 'APPROVED') {
      throw new ApiError(
        400,
        'Project must be APPROVED by a mentor before marking COMPLETED'
      );
    }
  }

  project.status = status;
  await project.save();

  return Project.findById(project._id)
    .populate('teamId', 'name leaderId members')
    .populate('ownerId', 'name email profileImage role');
}

module.exports = {
  getMentorProjects,
  getProjectReviews,
  createProjectReview,
  updateProjectStatus,
};
