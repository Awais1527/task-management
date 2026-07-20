const projectService = require('../services/projectService');

async function createProject(req, res, next) {
  try {
    const project = await projectService.createProject(req.body);
    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
}

async function getProjectById(req, res, next) {
  try {
    const project = await projectService.getProjectById(req.params.id);
    res.json(project);
  } catch (err) {
    next(err);
  }
}

async function getProjectSummary(req, res, next) {
  try {
    const summary = await projectService.getProjectSummary(req.params.id);
    res.json(summary);
  } catch (err) {
    next(err);
  }
}

module.exports = { createProject, getProjectById, getProjectSummary };
