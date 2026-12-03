const pool = require('../config/db');

async function findAll() {
  const { rows } = await pool.query(
    `SELECT c.id, c.name, c.description,
            (SELECT COUNT(*) FROM books x WHERE x.category_id = c.id)::int AS books_count
     FROM categories c
     ORDER BY c.name`
  );
  return rows;
}

async function create({ name, description }) {
  const { rows } = await pool.query(
    'INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *',
    [name, description]
  );
  return rows[0];
}

async function update(id, { name, description }) {
  const { rows } = await pool.query(
    'UPDATE categories SET name = $1, description = $2 WHERE id = $3 RETURNING *',
    [name, description, id]
  );
  return rows[0];
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM categories WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { findAll, create, update, remove };
