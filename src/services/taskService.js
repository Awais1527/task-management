const pool = require('../config/db');
const AppError = require('../utils/AppError');

const VALID_STATUSES = ['todo', 'in_progress', 'done'];
const VALID_PRIORITIES = ['low', 'medium', 'high'];

async function createTask({
  title,
  description,
  status,
  priority,
  project_id,
  assigned_to,
  due_date,
}) {
  if (!title || !project_id) {
    throw new AppError('Title and project_id are required');
  }

  if (status && !VALID_STATUSES.includes(status)) {
    throw new AppError(`Status must be one of: ${VALID_STATUSES.join(', ')}`);
  }

  if (priority && !VALID_PRIORITIES.includes(priority)) {
    throw new AppError(`Priority must be one of: ${VALID_PRIORITIES.join(', ')}`);
  }

  const project = await pool.query('SELECT id FROM projects WHERE id = $1', [project_id]);
  if (project.rowCount === 0) {
    throw new AppError('Project not found', 404);
  }

  if (assigned_to) {
    const user = await pool.query('SELECT id FROM users WHERE id = $1', [assigned_to]);
    if (user.rowCount === 0) {
      throw new AppError('Assigned user not found', 404);
    }
  }

  const result = await pool.query(
    `INSERT INTO tasks (title, description, status, priority, project_id, assigned_to, due_date)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, title, description, status, priority, project_id, assigned_to, due_date, created_at`,
    [
      title,
      description || null,
      status || 'todo',
      priority || 'medium',
      project_id,
      assigned_to || null,
      due_date || null,
    ]
  );

  return result.rows[0];
}

async function updateTaskStatus(id, status) {
  if (!status) {
    throw new AppError('Status is required');
  }

  if (!VALID_STATUSES.includes(status)) {
    throw new AppError(`Status must be one of: ${VALID_STATUSES.join(', ')}`);
  }

  const result = await pool.query(
    `UPDATE tasks SET status = $1
     WHERE id = $2
     RETURNING id, title, description, status, priority, project_id, assigned_to, due_date, created_at`,
    [status, id]
  );

  if (result.rowCount === 0) {
    throw new AppError('Task not found', 404);
  }

  return result.rows[0];
}

async function getTasks({ project_id, status, assigned_to }) {
  const conditions = [];
  const params = [];

  if (project_id) {
    params.push(project_id);
    conditions.push(`t.project_id = $${params.length}`);
  }

  if (status) {
    if (!VALID_STATUSES.includes(status)) {
      throw new AppError(`Status must be one of: ${VALID_STATUSES.join(', ')}`);
    }
    params.push(status);
    conditions.push(`t.status = $${params.length}`);
  }

  if (assigned_to) {
    params.push(assigned_to);
    conditions.push(`t.assigned_to = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await pool.query(
    `SELECT
       t.id, t.title, t.description, t.status, t.priority,
       t.project_id, t.assigned_to, t.due_date, t.created_at,
       p.name AS project_name,
       u.name AS assignee_name
     FROM tasks t
     JOIN projects p ON p.id = t.project_id
     LEFT JOIN users u ON u.id = t.assigned_to
     ${whereClause}
     ORDER BY t.created_at DESC`,
    params
  );

  return result.rows;
}

async function getOverdueTasks() {
  const result = await pool.query(
    `SELECT
       t.id, t.title, t.description, t.status, t.priority,
       t.due_date, t.created_at,
       p.id AS project_id, p.name AS project_name,
       u.id AS assignee_id, u.name AS assignee_name, u.email AS assignee_email
     FROM tasks t
     JOIN projects p ON p.id = t.project_id
     LEFT JOIN users u ON u.id = t.assigned_to
     WHERE t.due_date < CURRENT_DATE
       AND t.status != 'done'
     ORDER BY t.due_date ASC`
  );

  return result.rows;
}

module.exports = { createTask, updateTaskStatus, getTasks, getOverdueTasks };
