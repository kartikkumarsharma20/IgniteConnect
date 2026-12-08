const Project = require('./project.model');
const Team = require('../teams/team.model');
const ApiError = require('../../utils/ApiError');

function normalizeArray(value) {
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

async function ensureTeamMember(teamId, user) {
  const team = await Team.findById(teamId);
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }
  const isMember = team.members.some(
    (m) => m.toString() === user._id.toString()
  );
  if (!isMember && user.role !== 'ADMIN') {
    throw new ApiError(403, 'Forbidden: Only team members can manage team projects');
  }
  return team;
}

async function createProject(actor, body) {
  if (!body.name || !String(body.name).trim()) {
    throw new ApiError(400, 'Project name is required');
  }
  if (!body.teamId) {
    throw new ApiError(400, 'teamId is required');
  }

  await ensureTeamMember(body.teamId, actor);

  const project = await Project.create({
    name: String(body.name).trim(),
    description: body.description ? String(body.description).trim() : '',
    teamId: body.teamId,
    ownerId: actor._id,
    technologies: normalizeArray(body.technologies),
    githubUrl: body.githubUrl || '',
    liveUrl: body.liveUrl || '',
    linkedinUrl: body.linkedinUrl || '',
    docsUrl: body.docsUrl || '',
    reportSummary: body.reportSummary || {},
    startDate: body.startDate || Date.now(),
    deadline: body.deadline || null,
    progress: Number(body.progress) || 0,
  });

  return Project.findById(project._id)
    .populate({
      path: 'teamId',
      select: 'name description leaderId members',
      populate: { path: 'members', select: 'name email profileImage role' },
    })
    .populate('ownerId', 'name email profileImage role');
}

async function listProjects(actor, query = {}) {
  const filter = {};
  if (query.status) {
    filter.status = String(query.status).toUpperCase();
  }
  if (query.teamId) {
    filter.teamId = query.teamId;
  }
  if (query.mine === 'true') {
    const myTeams = await Team.find({ members: actor._id }).select('_id');
    const teamIds = myTeams.map((t) => t._id);
    filter.$or = [{ ownerId: actor._id }, { teamId: { $in: teamIds } }];
  }

  return Project.find(filter)
    .populate('teamId', 'name leaderId members')
    .populate('ownerId', 'name email profileImage role')
    .sort({ updatedAt: -1 });
}

async function getTeamProjects(teamId) {
  const team = await Team.findById(teamId);
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }
  return Project.find({ teamId })
    .populate('teamId', 'name leaderId members')
    .populate('ownerId', 'name email profileImage role')
    .sort({ updatedAt: -1 });
}

async function getProjectById(projectId) {
  const project = await Project.findById(projectId)
    .populate({
      path: 'teamId',
      select: 'name description leaderId members requiredSkills',
      populate: [
        { path: 'leaderId', select: 'name email profileImage role' },
        { path: 'members', select: 'name email profileImage role skills' },
      ],
    })
    .populate('ownerId', 'name email profileImage role');

  if (!project) {
    throw new ApiError(404, 'Project not found');
  }
  return project;
}

async function updateProject(projectId, actor, body) {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  await ensureTeamMember(project.teamId, actor);

  const editable = [
    'name',
    'description',
    'githubUrl',
    'liveUrl',
    'linkedinUrl',
    'docsUrl',
    'reportSummary',
    'startDate',
    'deadline',
  ];
  for (const field of editable) {
    if (body[field] !== undefined) {
      project[field] = body[field];
    }
  }
  if (body.technologies !== undefined) {
    project.technologies = normalizeArray(body.technologies);
  }
  if (body.progress !== undefined) {
    project.progress = Math.min(Math.max(Number(body.progress) || 0, 0), 100);
  }

  await project.save();
  return getProjectById(project._id);
}

async function deleteProject(projectId, actor) {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  const team = await Team.findById(project.teamId);
  const isOwner = project.ownerId.toString() === actor._id.toString();
  const isLeader = team && team.leaderId.toString() === actor._id.toString();

  if (!isOwner && !isLeader && actor.role !== 'ADMIN') {
    throw new ApiError(
      403,
      'Forbidden: Only project owner, team leader, or admin can delete project'
    );
  }

  await project.deleteOne();
  return { id: projectId, deleted: true };
}

module.exports = {
  ensureTeamMember,
  createProject,
  listProjects,
  getTeamProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
