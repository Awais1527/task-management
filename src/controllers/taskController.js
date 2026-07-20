const taskService = require('../services/taskService');

async function createTask(req, res, next) {
  try {
    const task = await taskService.createTask(req.body);
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
}

async function updateTaskStatus(req, res, next) {
  try {
    const task = await taskService.updateTaskStatus(req.params.id, req.body.status);
    res.json(task);
  } catch (err) {
    next(err);
  }
}

async function getTasks(req, res, next) {
  try {
    const tasks = await taskService.getTasks({
      project_id: req.query.project_id,
      status: req.query.status,
      assigned_to: req.query.assigned_to,
    });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
}

async function getOverdueTasks(req, res, next) {
  try {
    const tasks = await taskService.getOverdueTasks();
    res.json(tasks);
  } catch (err) {
    next(err);
  }
}

module.exports = { createTask, updateTaskStatus, getTasks, getOverdueTasks };
