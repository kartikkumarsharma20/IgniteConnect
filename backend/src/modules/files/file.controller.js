const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const fileService = require('./file.service');

const uploadProjectFile = asyncHandler(async (req, res) => {
  const doc = await fileService.uploadProjectFile(
    req.params.projectId,
    req.user,
    req.file,
    req
  );
  return sendSuccess(res, 201, 'File uploaded successfully', doc);
});

const getProjectFiles = asyncHandler(async (req, res) => {
  const files = await fileService.getProjectFiles(req.params.projectId);
  return sendSuccess(res, 200, 'Files fetched successfully', files);
});

const getFileById = asyncHandler(async (req, res) => {
  const file = await fileService.getFileById(req.params.id);
  return sendSuccess(res, 200, 'File fetched successfully', file);
});

const deleteFile = asyncHandler(async (req, res) => {
  const result = await fileService.deleteFile(req.params.id, req.user);
  return sendSuccess(res, 200, 'File deleted successfully', result);
});

module.exports = {
  uploadProjectFile,
  getProjectFiles,
  getFileById,
  deleteFile,
};
