const Task = require('./task.model');
const Project = require('../projects/project.model');
const Team = require('../teams/team.model');
const ApiError = require('../../utils/ApiError');
const { ensureTeamMember } = require('../projects/project.service');
const { createNotification } = require('../notifications/notification.service');

async function recalculateProjectProgress(projectId) {
  const tasks = await Task.find({ projectId });
  if (tasks.length === 0) return;
  const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
  const progress = Math.round((completed / tasks.length) * 100);
  await Project.findByIdAndUpdate(projectId, { progress });
}

async function createTask(projectId, actor, body) {
  if (!body.title || !String(body.title).trim()) {
    throw new ApiError(400, 'Task title is required');
  }

  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }
  const team = await ensureTeamMember(project.teamId, actor);

  if (body.assignedTo) {
    const isAssigneeMember = team.members.some(
      (m) => m.toString() === body.assignedTo.toString()
    );
    if (!isAssigneeMember) {
      throw new ApiError(400, 'assignedTo user must be a member of the project team');
    }
  }

  const task = await Task.create({
    projectId,
    title: String(body.title).trim(),
    description: body.description ? String(body.description).trim() : '',
    assignedTo: body.assignedTo || null,
    createdBy: actor._id,
    priority: body.priority || 'MEDIUM',
    status: body.status || 'TODO',
    dueDate: body.dueDate || null,
  });

  if (task.assignedTo && task.assignedTo.toString() !== actor._id.toString()) {
    await createNotification({
      recipientId: task.assignedTo,
      type: 'TASK_ASSIGNED',
      message: `You were assigned ${task.title}.`,
      relatedId: project._id,
    });
  }

  await recalculateProjectProgress(projectId);

  return Task.findById(task._id)
    .populate('assignedTo', 'name email profileImage role')
    .populate('createdBy', 'name email profileImage role');
}

async function getProjectTasks(projectId) {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }
  return Task.find({ projectId })
    .populate('assignedTo', 'name email profileImage role')
    .populate('createdBy', 'name email profileImage role')
    .sort({ createdAt: -1 });
}

async function getTaskById(taskId) {
  const task = await Task.findById(taskId)
    .populate('assignedTo', 'name email profileImage role')
    .populate('createdBy', 'name email profileImage role');
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }
  return task;
}

async function updateTask(taskId, actor, body) {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }
  const project = await Project.findById(task.projectId);
  await ensureTeamMember(project.teamId, actor);

  const editable = ['title', 'description', 'priority', 'status', 'dueDate', 'assignedTo'];
  for (const field of editable) {
    if (body[field] !== undefined) {
      task[field] = body[field];
    }
  }
  await task.save();
  await recalculateProjectProgress(task.projectId);
  return getTaskById(task._id);
}

async function updateTaskStatus(taskId, actor, status) {
  if (!status || !Task.TASK_STATUSES.includes(status)) {
    throw new ApiError(
      400,
      `Invalid status. Allowed: ${Task.TASK_STATUSES.join(', ')}`
    );
  }
  const task = await Task.findById(taskId);
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }
  const project = await Project.findById(task.projectId);
  await ensureTeamMember(project.teamId, actor);

  task.status = status;
  await task.save();
  await recalculateProjectProgress(task.projectId);
  return getTaskById(task._id);
}

async function assignTask(taskId, actor, assignedTo) {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }
  const project = await Project.findById(task.projectId);
  const team = await Team.findById(project.teamId);
  const isLeaderOrOwner =
    team.leaderId.toString() === actor._id.toString() ||
    project.ownerId.toString() === actor._id.toString() ||
    actor.role === 'ADMIN';

  if (!isLeaderOrOwner) {
    throw new ApiError(
      403,
      'Forbidden: Only team leader, project owner, or admin can assign tasks'
    );
  }

  if (assignedTo) {
    const isMember = team.members.some(
      (m) => m.toString() === assignedTo.toString()
    );
    if (!isMember) {
      throw new ApiError(400, 'Assignee must be a member of the team');
    }
  }

  task.assignedTo = assignedTo || null;
  await task.save();

  if (assignedTo && assignedTo.toString() !== actor._id.toString()) {
    await createNotification({
      recipientId: assignedTo,
      type: 'TASK_ASSIGNED',
      message: `You were assigned ${task.title}.`,
      relatedId: project._id,
    });
  }

  return getTaskById(task._id);
}

async function deleteTask(taskId, actor) {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }
  const project = await Project.findById(task.projectId);
  const team = await Team.findById(project.teamId);
  const canDelete =
    task.createdBy.toString() === actor._id.toString() ||
    project.ownerId.toString() === actor._id.toString() ||
    team.leaderId.toString() === actor._id.toString() ||
    actor.role === 'ADMIN';

  if (!canDelete) {
    throw new ApiError(403, 'Forbidden: Not authorized to delete this task');
  }

  const projectId = task.projectId;
  await task.deleteOne();
  await recalculateProjectProgress(projectId);
  return { id: taskId, deleted: true };
}

module.exports = {
  createTask,
  getProjectTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  assignTask,
  deleteTask,
};
