const express = require('express');
const projectController = require('../controllers/projectController');
const authenticate = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.post('/', projectController.createProject);
router.get('/:id/summary', projectController.getProjectSummary);
router.get('/:id', projectController.getProjectById);

module.exports = router;
