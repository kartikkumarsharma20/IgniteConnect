const fs = require('fs');
const path = require('path');
const File = require('./file.model');
const Project = require('../projects/project.model');
const Team = require('../teams/team.model');
const ApiError = require('../../utils/ApiError');
const { uploadFileToStorage } = require('../../config/cloudinary');
const { ensureTeamMember } = require('../projects/project.service');

async function uploadProjectFile(projectId, actor, file, req) {
  if (!file) {
    throw new ApiError(400, 'File is required');
  }

  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }
  await ensureTeamMember(project.teamId, actor);

  const uploaded = await uploadFileToStorage(file, req);

  const doc = await File.create({
    projectId,
    uploadedBy: actor._id,
    originalName: file.originalname,
    url: uploaded.url,
    publicId: uploaded.publicId,
    mimeType: file.mimetype,
    size: file.size,
  });

  return File.findById(doc._id).populate('uploadedBy', 'name email profileImage role');
}

async function getProjectFiles(projectId) {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }
  return File.find({ projectId })
    .populate('uploadedBy', 'name email profileImage role')
    .sort({ createdAt: -1 });
}

async function getFileById(fileId) {
  const file = await File.findById(fileId).populate(
    'uploadedBy',
    'name email profileImage role'
  );
  if (!file) {
    throw new ApiError(404, 'File not found');
  }
  return file;
}

async function deleteFile(fileId, actor) {
  const file = await File.findById(fileId);
  if (!file) {
    throw new ApiError(404, 'File not found');
  }

  const project = await Project.findById(file.projectId);
  const team = project ? await Team.findById(project.teamId) : null;
  const isAuthorized =
    file.uploadedBy.toString() === actor._id.toString() ||
    (team && team.leaderId.toString() === actor._id.toString()) ||
    actor.role === 'ADMIN';

  if (!isAuthorized) {
    throw new ApiError(403, 'Forbidden: Not authorized to delete this file');
  }

  if (file.publicId) {
    const localPath = path.join(__dirname, '..', '..', '..', 'uploads', file.publicId);
    if (fs.existsSync(localPath)) {
      fs.unlinkSync(localPath);
    }
  }

  await file.deleteOne();
  return { id: fileId, deleted: true };
}

module.exports = {
  uploadProjectFile,
  getProjectFiles,
  getFileById,
  deleteFile,
};
