const pool = require('../config/db');

async function findAll() {
  const { rows } = await pool.query(
    `SELECT s.id, s.name, s.description,
            (SELECT COUNT(*) FROM doctors x WHERE x.specialty_id = s.id)::int AS doctors_count
     FROM specialties s
     ORDER BY s.name`
  );
  return rows;
}

async function create({ name, description }) {
  const { rows } = await pool.query(
    'INSERT INTO specialties (name, description) VALUES ($1, $2) RETURNING *',
    [name, description]
  );
  return rows[0];
}

async function update(id, { name, description }) {
  const { rows } = await pool.query(
    'UPDATE specialties SET name = $1, description = $2 WHERE id = $3 RETURNING *',
    [name, description, id]
  );
  return rows[0];
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM specialties WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { findAll, create, update, remove };
