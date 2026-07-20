const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const AppError = require('../utils/AppError');

async function createUser({ name, email, password }) {
  if (!name || !email || !password) {
    throw new AppError('Name, email, and password are required');
  }

  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name, email, passwordHash]
    );
    return result.rows[0];
  } catch (err) {
    if (err.code === '23505') {
      throw new AppError('Email already exists', 409);
    }
    throw err;
  }
}

async function getUserById(id) {
  const result = await pool.query(
    `SELECT id, name, email, created_at FROM users WHERE id = $1`,
    [id]
  );

  if (result.rowCount === 0) {
    throw new AppError('User not found', 404);
  }

  return result.rows[0];
}

module.exports = { createUser, getUserById };
