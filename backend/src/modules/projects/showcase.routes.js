const express = require('express');
const Project = require('../projects/project.model');
const File = require('../files/file.model');
const Review = require('../reviews/review.model');
const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const ApiError = require('../../utils/ApiError');

const router = express.Router();

// Public showcase listing of APPROVED / COMPLETED projects
router.get(
  '/projects',
  asyncHandler(async (req, res) => {
    const projects = await Project.find({
      status: { $in: ['APPROVED', 'COMPLETED'] },
    })
      .populate({
        path: 'teamId',
        select: 'name description members',
        populate: { path: 'members', select: 'name profileImage role' },
      })
      .populate('ownerId', 'name profileImage role')
      .sort({ updatedAt: -1 });

    return sendSuccess(res, 200, 'Showcase projects fetched successfully', projects);
  })
);

router.get(
  '/projects/:id',
  asyncHandler(async (req, res) => {
    const project = await Project.findOne({
      _id: req.params.id,
      status: { $in: ['APPROVED', 'COMPLETED'] },
    })
      .populate({
        path: 'teamId',
        select: 'name description members',
        populate: { path: 'members', select: 'name profileImage role skills' },
      })
      .populate('ownerId', 'name profileImage role');

    if (!project) {
      throw new ApiError(404, 'Showcase project not found');
    }

    const [files, reviews] = await Promise.all([
      File.find({ projectId: project._id }).select('originalName url mimeType size createdAt'),
      Review.find({ projectId: project._id })
        .populate('mentorId', 'name profileImage role')
        .sort({ reviewedAt: -1 }),
    ]);

    return sendSuccess(res, 200, 'Showcase project details fetched successfully', {
      ...project.toJSON(),
      files,
      reviews,
    });
  })
);

module.exports = router;
