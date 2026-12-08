const asyncHandler = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/ApiResponse');
const teamService = require('./team.service');

const createTeam = asyncHandler(async (req, res) => {
  const team = await teamService.createTeam(req.user, req.body);
  return sendSuccess(res, 201, 'Team created successfully', team);
});

const listTeams = asyncHandler(async (req, res) => {
  const teams = await teamService.listTeams(req.user._id, req.query);
  return sendSuccess(res, 200, 'Teams fetched successfully', teams);
});

const getTeamById = asyncHandler(async (req, res) => {
  const team = await teamService.getTeamById(req.params.id, req.user);
  return sendSuccess(res, 200, 'Team details fetched successfully', team);
});

const updateTeam = asyncHandler(async (req, res) => {
  const team = await teamService.updateTeam(req.params.id, req.user, req.body);
  return sendSuccess(res, 200, 'Team updated successfully', team);
});

const deleteTeam = asyncHandler(async (req, res) => {
  const result = await teamService.deleteTeam(req.params.id, req.user);
  return sendSuccess(res, 200, 'Team deleted successfully', result);
});

const inviteUser = asyncHandler(async (req, res) => {
  const reqDoc = await teamService.inviteUser(req.params.id, req.user, req.body);
  return sendSuccess(res, 201, 'Invitation sent successfully', reqDoc);
});

const joinRequest = asyncHandler(async (req, res) => {
  const reqDoc = await teamService.requestJoinTeam(req.params.id, req.user);
  return sendSuccess(res, 201, 'Join request submitted successfully', reqDoc);
});

const acceptMember = asyncHandler(async (req, res) => {
  const result = await teamService.acceptMember(req.params.id, req.user, req.body);
  return sendSuccess(res, 200, 'Team request processed successfully', result);
});

const removeMember = asyncHandler(async (req, res) => {
  const team = await teamService.removeMember(
    req.params.id,
    req.params.userId,
    req.user
  );
  return sendSuccess(res, 200, 'Team member removed successfully', team);
});

const getMyRequests = asyncHandler(async (req, res) => {
  const requests = await teamService.getMyTeamRequests(req.user._id);
  return sendSuccess(res, 200, 'Team requests fetched successfully', requests);
});

module.exports = {
  createTeam,
  listTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
  inviteUser,
  joinRequest,
  acceptMember,
  removeMember,
  getMyRequests,
};
