const pool = require('../config/db');
const AppError = require('../utils/AppError');

async function createProject({ name, description, owner_id }) {
  if (!name || !owner_id) {
    throw new AppError('Name and owner_id are required');
  }

  const owner = await pool.query('SELECT id FROM users WHERE id = $1', [owner_id]);
  if (owner.rowCount === 0) {
    throw new AppError('Owner not found', 404);
  }

  const result = await pool.query(
    `INSERT INTO projects (name, description, owner_id)
     VALUES ($1, $2, $3)
     RETURNING id, name, description, owner_id, created_at`,
    [name, description || null, owner_id]
  );

  return result.rows[0];
}

async function getProjectById(id) {
  const result = await pool.query(
    `SELECT
       p.id, p.name, p.description, p.created_at,
       u.id AS owner_id, u.name AS owner_name, u.email AS owner_email
     FROM projects p
     JOIN users u ON u.id = p.owner_id
     WHERE p.id = $1`,
    [id]
  );

  if (result.rowCount === 0) {
    throw new AppError('Project not found', 404);
  }

  const row = result.rows[0];
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    created_at: row.created_at,
    owner: {
      id: row.owner_id,
      name: row.owner_name,
      email: row.owner_email,
    },
  };
}

async function getProjectSummary(id) {
  const project = await pool.query('SELECT id, name FROM projects WHERE id = $1', [id]);
  if (project.rowCount === 0) {
    throw new AppError('Project not found', 404);
  }

  const counts = await pool.query(
    `SELECT status, COUNT(*)::int AS count
     FROM tasks
     WHERE project_id = $1
     GROUP BY status`,
    [id]
  );

  const taskCounts = { todo: 0, in_progress: 0, done: 0 };
  for (const row of counts.rows) {
    taskCounts[row.status] = row.count;
  }

  return {
    id: project.rows[0].id,
    name: project.rows[0].name,
    task_counts: taskCounts,
  };
}

module.exports = { createProject, getProjectById, getProjectSummary };
