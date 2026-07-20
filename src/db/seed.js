require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function seed() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userCount = await client.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCount.rows[0].count, 10) > 0) {
      // Backfill passwords for existing seed users that were created before auth
      const passwordHash = await bcrypt.hash('password123', 10);
      await client.query(
        `UPDATE users SET password_hash = $1 WHERE password_hash IS NULL`,
        [passwordHash]
      );
      await client.query('COMMIT');
      console.log('Seed data already exists; password hashes backfilled if missing.');
      return;
    }

    const passwordHash = await bcrypt.hash('password123', 10);

    const alice = await client.query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id`,
      ['Alice Johnson', 'alice@example.com', passwordHash]
    );
    const bob = await client.query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id`,
      ['Bob Smith', 'bob@example.com', passwordHash]
    );

    const project = await client.query(
      `INSERT INTO projects (name, description, owner_id)
       VALUES ($1, $2, $3) RETURNING id`,
      ['Website Redesign', 'Redesign the company website', alice.rows[0].id]
    );

    await client.query(
      `INSERT INTO tasks (title, description, status, priority, project_id, assigned_to, due_date)
       VALUES
         ($1, $2, 'todo', 'high', $3, $4, CURRENT_DATE + 7),
         ($5, $6, 'in_progress', 'medium', $3, $7, CURRENT_DATE - 1),
         ($8, $9, 'done', 'low', $3, $4, CURRENT_DATE + 14)`,
      [
        'Design homepage mockup',
        'Create wireframes and mockups for the homepage',
        project.rows[0].id,
        bob.rows[0].id,
        'Implement navigation',
        'Build responsive navigation component',
        alice.rows[0].id,
        'Write project README',
        'Document setup and API usage',
      ]
    );

    await client.query('COMMIT');
    console.log('Seed data inserted successfully.');
    console.log('Seed login: alice@example.com / password123');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
