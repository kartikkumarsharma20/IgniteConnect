const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const projectService = require('./project.service');

const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.user, req.body);
  return sendSuccess(res, 201, 'Project created successfully', project);
});

const listProjects = asyncHandler(async (req, res) => {
  const projects = await projectService.listProjects(req.user, req.query);
  return sendSuccess(res, 200, 'Projects fetched successfully', projects);
});

const getTeamProjects = asyncHandler(async (req, res) => {
  const projects = await projectService.getTeamProjects(req.params.teamId);
  return sendSuccess(res, 200, 'Team projects fetched successfully', projects);
});

const getProjectById = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectById(req.params.id);
  return sendSuccess(res, 200, 'Project fetched successfully', project);
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.params.id, req.user, req.body);
  return sendSuccess(res, 200, 'Project updated successfully', project);
});

const deleteProject = asyncHandler(async (req, res) => {
  const result = await projectService.deleteProject(req.params.id, req.user);
  return sendSuccess(res, 200, 'Project deleted successfully', result);
});

module.exports = {
  createProject,
  listProjects,
  getTeamProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
