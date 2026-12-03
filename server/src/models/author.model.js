const pool = require('../config/db');

async function findAll() {
  const { rows } = await pool.query(
    `SELECT a.id, a.name, a.nationality, a.birth_year,
            (SELECT COUNT(*) FROM books x WHERE x.author_id = a.id)::int AS books_count
     FROM authors a
     ORDER BY a.name`
  );
  return rows;
}

async function create({ name, nationality, birth_year }) {
  const { rows } = await pool.query(
    'INSERT INTO authors (name, nationality, birth_year) VALUES ($1, $2, $3) RETURNING *',
    [name, nationality, birth_year]
  );
  return rows[0];
}

async function update(id, { name, nationality, birth_year }) {
  const { rows } = await pool.query(
    'UPDATE authors SET name = $1, nationality = $2, birth_year = $3 WHERE id = $4 RETURNING *',
    [name, nationality, birth_year, id]
  );
  return rows[0];
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM authors WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { findAll, create, update, remove };
