const Team = require('./team.model');
const TeamRequest = require('./teamRequest.model');
const User = require('../users/user.model');
const ApiError = require('../../utils/ApiError');
const { createNotification } = require('../notifications/notification.service');

function normalizeSkills(skills) {
  if (Array.isArray(skills)) {
    return skills.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof skills === 'string') {
    return skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

async function createTeam(leader, body) {
  if (!body.name || !String(body.name).trim()) {
    throw new ApiError(400, 'Team name is required');
  }

  const team = await Team.create({
    name: String(body.name).trim(),
    description: body.description ? String(body.description).trim() : '',
    leaderId: leader._id,
    members: [leader._id],
    requiredSkills: normalizeSkills(body.requiredSkills),
    maxMembers: Number(body.maxMembers) || 5,
  });

  return Team.findById(team._id)
    .populate('leaderId', 'name email profileImage role')
    .populate('members', 'name email profileImage role skills');
}

async function listTeams(userId, query = {}) {
  const filter = {};
  if (query.mine === 'true') {
    filter.members = userId;
  }
  if (query.search) {
    const regex = new RegExp(String(query.search).trim(), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { requiredSkills: regex }];
  }

  return Team.find(filter)
    .populate('leaderId', 'name email profileImage role')
    .populate('members', 'name email profileImage role skills')
    .sort({ createdAt: -1 });
}

async function getTeamById(teamId, viewer) {
  const team = await Team.findById(teamId)
    .populate('leaderId', 'name email profileImage role')
    .populate('members', 'name email profileImage role skills');
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }

  const isLeader = team.leaderId._id.toString() === viewer._id.toString();
  const isMember = team.members.some(
    (m) => m._id.toString() === viewer._id.toString()
  );

  let pendingRequests = [];
  if (isLeader || viewer.role === 'ADMIN') {
    pendingRequests = await TeamRequest.find({
      teamId: team._id,
      status: 'PENDING',
    })
      .populate('userId', 'name email profileImage role skills')
      .populate('invitedBy', 'name email');
  } else if (isMember) {
    pendingRequests = await TeamRequest.find({
      teamId: team._id,
      status: 'PENDING',
    })
      .populate('userId', 'name email profileImage role skills')
      .populate('invitedBy', 'name email');
  } else {
    pendingRequests = await TeamRequest.find({
      teamId: team._id,
      userId: viewer._id,
      status: 'PENDING',
    });
  }

  return {
    ...team.toJSON(),
    pendingRequests,
  };
}

async function updateTeam(teamId, actor, body) {
  const team = await Team.findById(teamId);
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }
  if (team.leaderId.toString() !== actor._id.toString() && actor.role !== 'ADMIN') {
    throw new ApiError(403, 'Forbidden: Only team leader or admin can update the team');
  }

  if (body.name !== undefined) team.name = String(body.name).trim();
  if (body.description !== undefined) team.description = String(body.description).trim();
  if (body.requiredSkills !== undefined) {
    team.requiredSkills = normalizeSkills(body.requiredSkills);
  }
  if (body.maxMembers !== undefined) {
    const nextMax = Number(body.maxMembers);
    if (nextMax < team.members.length) {
      throw new ApiError(
        400,
        `maxMembers cannot be less than current member count (${team.members.length})`
      );
    }
    team.maxMembers = nextMax;
  }

  await team.save();
  return Team.findById(team._id)
    .populate('leaderId', 'name email profileImage role')
    .populate('members', 'name email profileImage role skills');
}

async function deleteTeam(teamId, actor) {
  const team = await Team.findById(teamId);
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }
  if (team.leaderId.toString() !== actor._id.toString() && actor.role !== 'ADMIN') {
    throw new ApiError(403, 'Forbidden: Only team leader or admin can delete the team');
  }
  await TeamRequest.deleteMany({ teamId: team._id });
  await team.deleteOne();
  return { id: teamId, deleted: true };
}

async function inviteUser(teamId, actor, body) {
  const team = await Team.findById(teamId);
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }
  if (team.leaderId.toString() !== actor._id.toString() && actor.role !== 'ADMIN') {
    throw new ApiError(403, 'Forbidden: Only team leader can invite members');
  }
  if (team.members.length >= team.maxMembers) {
    throw new ApiError(400, 'Team has already reached maximum member capacity');
  }

  let targetUser = null;
  if (body.userId) {
    targetUser = await User.findById(body.userId);
  } else if (body.email) {
    targetUser = await User.findOne({ email: String(body.email).trim().toLowerCase() });
  } else {
    throw new ApiError(400, 'Provide userId or email to invite');
  }

  if (!targetUser) {
    throw new ApiError(404, 'User to invite not found');
  }
  if (team.members.some((m) => m.toString() === targetUser._id.toString())) {
    throw new ApiError(409, 'User is already a member of this team');
  }

  const existingPending = await TeamRequest.findOne({
    teamId: team._id,
    userId: targetUser._id,
    status: 'PENDING',
  });
  if (existingPending) {
    throw new ApiError(409, 'A pending invitation or join request already exists');
  }

  const request = await TeamRequest.create({
    teamId: team._id,
    userId: targetUser._id,
    invitedBy: actor._id,
    type: 'INVITE',
  });

  await createNotification({
    recipientId: targetUser._id,
    type: 'TEAM_INVITE',
    message: `You were invited to join ${team.name}.`,
    relatedId: team._id,
  });

  return request;
}

async function requestJoinTeam(teamId, actor) {
  const team = await Team.findById(teamId);
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }
  if (team.members.some((m) => m.toString() === actor._id.toString())) {
    throw new ApiError(409, 'You are already a member of this team');
  }
  if (team.members.length >= team.maxMembers) {
    throw new ApiError(400, 'Team is already full');
  }

  const existingPending = await TeamRequest.findOne({
    teamId: team._id,
    userId: actor._id,
    status: 'PENDING',
  });
  if (existingPending) {
    throw new ApiError(409, 'You already have a pending request for this team');
  }

  const request = await TeamRequest.create({
    teamId: team._id,
    userId: actor._id,
    type: 'JOIN_REQUEST',
  });

  await createNotification({
    recipientId: team.leaderId,
    type: 'TEAM_JOIN_REQUEST',
    message: `${actor.name} requested to join ${team.name}.`,
    relatedId: team._id,
  });

  return request;
}

async function acceptMember(teamId, actor, body) {
  const team = await Team.findById(teamId);
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }

  const requestFilter = { teamId: team._id, status: 'PENDING' };
  if (body.requestId) {
    requestFilter._id = body.requestId;
  } else if (body.userId) {
    requestFilter.userId = body.userId;
  } else {
    requestFilter.userId = actor._id;
  }

  const request = await TeamRequest.findOne(requestFilter);
  if (!request) {
    throw new ApiError(404, 'Pending team invitation or join request not found');
  }

  const isLeader = team.leaderId.toString() === actor._id.toString();
  const isInvitedUser =
    request.type === 'INVITE' &&
    request.userId.toString() === actor._id.toString();

  if (!isLeader && !isInvitedUser && actor.role !== 'ADMIN') {
    throw new ApiError(403, 'Forbidden: Not authorized to process this request');
  }

  if (body.action === 'REJECT') {
    request.status = 'REJECTED';
    await request.save();
    return { team, request };
  }

  if (team.members.length >= team.maxMembers) {
    throw new ApiError(400, 'Team has already reached maximum member capacity');
  }

  if (!team.members.some((m) => m.toString() === request.userId.toString())) {
    team.members.push(request.userId);
    await team.save();
  }

  request.status = 'ACCEPTED';
  await request.save();

  const notifyRecipient = isInvitedUser ? team.leaderId : request.userId;
  await createNotification({
    recipientId: notifyRecipient,
    type: 'TEAM_MEMBER_ACCEPTED',
    message: isInvitedUser
      ? `${actor.name} accepted the invitation to join ${team.name}.`
      : `Your request to join ${team.name} was accepted.`,
    relatedId: team._id,
  });

  const updatedTeam = await Team.findById(team._id)
    .populate('leaderId', 'name email profileImage role')
    .populate('members', 'name email profileImage role skills');

  return { team: updatedTeam, request };
}

async function removeMember(teamId, targetUserId, actor) {
  const team = await Team.findById(teamId);
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }

  const isLeader = team.leaderId.toString() === actor._id.toString();
  const isSelf = targetUserId === actor._id.toString();
  if (!isLeader && !isSelf && actor.role !== 'ADMIN') {
    throw new ApiError(403, 'Forbidden: Only team leader or the member themselves can remove');
  }
  if (targetUserId === team.leaderId.toString()) {
    throw new ApiError(400, 'Team leader cannot be removed; delete or transfer the team instead');
  }

  const beforeCount = team.members.length;
  team.members = team.members.filter((m) => m.toString() !== targetUserId);
  if (team.members.length === beforeCount) {
    throw new ApiError(404, 'User is not a member of this team');
  }

  await team.save();
  return Team.findById(team._id)
    .populate('leaderId', 'name email profileImage role')
    .populate('members', 'name email profileImage role skills');
}

async function getMyTeamRequests(userId) {
  const leaderTeams = await Team.find({ leaderId: userId }).select('_id');
  const leaderTeamIds = leaderTeams.map((t) => t._id);

  const [incomingInvites, myJoinRequests, leaderPendingRequests] = await Promise.all([
    TeamRequest.find({ userId, type: 'INVITE', status: 'PENDING' })
      .populate('teamId', 'name description maxMembers members')
      .populate('invitedBy', 'name email'),
    TeamRequest.find({ userId, type: 'JOIN_REQUEST', status: 'PENDING' }).populate(
      'teamId',
      'name description'
    ),
    TeamRequest.find({
      teamId: { $in: leaderTeamIds },
      type: 'JOIN_REQUEST',
      status: 'PENDING',
    })
      .populate('teamId', 'name')
      .populate('userId', 'name email profileImage skills'),
  ]);

  return {
    incomingInvites,
    myJoinRequests,
    leaderPendingRequests,
  };
}

module.exports = {
  createTeam,
  listTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
  inviteUser,
  requestJoinTeam,
  acceptMember,
  removeMember,
  getMyTeamRequests,
};
