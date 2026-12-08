const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const controller = require('./project.controller');
const taskController = require('../tasks/task.controller');
const fileController = require('../files/file.controller');
const reviewController = require('../reviews/review.controller');
const upload = require('../../middleware/upload');

const router = express.Router();

router.use(authMiddleware);

router.post('/', controller.createProject);
router.get('/', controller.listProjects);
router.get('/team/:teamId', controller.getTeamProjects);

// Nested project tasks
router.post('/:projectId/tasks', taskController.createTask);
router.get('/:projectId/tasks', taskController.getProjectTasks);

// Nested project files
router.post('/:projectId/files', upload.single('file'), fileController.uploadProjectFile);
router.get('/:projectId/files', fileController.getProjectFiles);

// Nested project reviews & status transition
router.get('/:id/review', reviewController.getProjectReviews);
router.post('/:id/review', reviewController.createProjectReview);
router.put('/:id/status', reviewController.updateProjectStatus);

router.get('/:id', controller.getProjectById);
router.put('/:id', controller.updateProject);
router.delete('/:id', controller.deleteProject);

module.exports = router;
