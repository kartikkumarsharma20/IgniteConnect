const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const taskService = require('./task.service');

const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.params.projectId, req.user, req.body);
  return sendSuccess(res, 201, 'Task created successfully', task);
});

const getProjectTasks = asyncHandler(async (req, res) => {
  const tasks = await taskService.getProjectTasks(req.params.projectId);
  return sendSuccess(res, 200, 'Tasks fetched successfully', tasks);
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id);
  return sendSuccess(res, 200, 'Task fetched successfully', task);
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.user, req.body);
  return sendSuccess(res, 200, 'Task updated successfully', task);
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await taskService.updateTaskStatus(
    req.params.id,
    req.user,
    req.body.status
  );
  return sendSuccess(res, 200, 'Task status updated successfully', task);
});

const assignTask = asyncHandler(async (req, res) => {
  const task = await taskService.assignTask(
    req.params.id,
    req.user,
    req.body.assignedTo
  );
  return sendSuccess(res, 200, 'Task assigned successfully', task);
});

const deleteTask = asyncHandler(async (req, res) => {
  const result = await taskService.deleteTask(req.params.id, req.user);
  return sendSuccess(res, 200, 'Task deleted successfully', result);
});

module.exports = {
  createTask,
  getProjectTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  assignTask,
  deleteTask,
};
