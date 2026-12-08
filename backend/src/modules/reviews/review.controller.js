const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const reviewService = require('./review.service');

const getMentorProjects = asyncHandler(async (req, res) => {
  const projects = await reviewService.getMentorProjects(req.query);
  return sendSuccess(res, 200, 'Mentor review queue fetched successfully', projects);
});

const getProjectReviews = asyncHandler(async (req, res) => {
  const reviews = await reviewService.getProjectReviews(req.params.id);
  return sendSuccess(res, 200, 'Project reviews fetched successfully', reviews);
});

const createProjectReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createProjectReview(
    req.params.id,
    req.user,
    req.body
  );
  return sendSuccess(res, 201, 'Review submitted successfully', review);
});

const updateProjectStatus = asyncHandler(async (req, res) => {
  const project = await reviewService.updateProjectStatus(
    req.params.id,
    req.user,
    req.body.status
  );
  return sendSuccess(res, 200, 'Project status updated successfully', project);
});

module.exports = {
  getMentorProjects,
  getProjectReviews,
  createProjectReview,
  updateProjectStatus,
};
