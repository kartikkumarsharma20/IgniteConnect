const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const controller = require('./team.controller');

const router = express.Router();

router.use(authMiddleware);

router.get('/requests/me', controller.getMyRequests);
router.post('/', controller.createTeam);
router.get('/', controller.listTeams);
router.get('/:id', controller.getTeamById);
router.put('/:id', controller.updateTeam);
router.delete('/:id', controller.deleteTeam);
router.post('/:id/invite', controller.inviteUser);
router.post('/:id/join-request', controller.joinRequest);
router.post('/:id/accept-member', controller.acceptMember);
router.delete('/:id/members/:userId', controller.removeMember);

module.exports = router;
