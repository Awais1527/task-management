const express = require('express');
const taskController = require('../controllers/taskController');
const authenticate = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/overdue', taskController.getOverdueTasks);
router.get('/', taskController.getTasks);
router.post('/', taskController.createTask);
router.patch('/:id/status', taskController.updateTaskStatus);

module.exports = router;
