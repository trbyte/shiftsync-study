const pool = require('../config/db');

async function findAll() {
  const { rows } = await pool.query(
    `SELECT d.id, d.name, d.floor, d.phone_ext,
            (SELECT COUNT(*) FROM doctors x WHERE x.department_id = d.id)::int AS doctors_count
     FROM departments d
     ORDER BY d.name`
  );
  return rows;
}

async function create({ name, floor, phone_ext }) {
  const { rows } = await pool.query(
    'INSERT INTO departments (name, floor, phone_ext) VALUES ($1, $2, $3) RETURNING *',
    [name, floor, phone_ext]
  );
  return rows[0];
}

async function update(id, { name, floor, phone_ext }) {
  const { rows } = await pool.query(
    'UPDATE departments SET name = $1, floor = $2, phone_ext = $3 WHERE id = $4 RETURNING *',
    [name, floor, phone_ext, id]
  );
  return rows[0];
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM departments WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { findAll, create, update, remove };
