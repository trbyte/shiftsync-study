const pool = require('../config/db');

async function findAll(search) {
  const { rows } = await pool.query(
    `SELECT m.id, m.full_name, m.license_no, m.years_experience, m.max_daily_patients,
            a.name AS department_name, c.name AS specialty_name,
            (SELECT COUNT(*) FROM appointments e WHERE e.doctor_id = m.id AND e.status = 'scheduled')::int AS open_appointments
     FROM doctors m
     JOIN departments a ON a.id = m.department_id
     LEFT JOIN specialties c ON c.id = m.specialty_id
     WHERE ($1::text IS NULL OR m.full_name ILIKE $1)
     ORDER BY m.full_name`,
    [search ? `%${search}%` : null]
  );
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query(
    `SELECT m.*, a.name AS department_name, c.name AS specialty_name
     FROM doctors m
     JOIN departments a ON a.id = m.department_id
     LEFT JOIN specialties c ON c.id = m.specialty_id
     WHERE m.id = $1`,
    [id]
  );
  return rows[0];
}

async function create({ full_name, department_id, specialty_id, license_no, years_experience, max_daily_patients }) {
  const { rows } = await pool.query(
    'INSERT INTO doctors (full_name, department_id, specialty_id, license_no, years_experience, max_daily_patients) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
    [full_name, department_id, specialty_id, license_no, years_experience, max_daily_patients]
  );
  return rows[0];
}

async function update(id, { full_name, department_id, specialty_id, license_no, years_experience, max_daily_patients }) {
  const { rows } = await pool.query(
    'UPDATE doctors SET full_name = $1, department_id = $2, specialty_id = $3, license_no = $4, experience_years = $5, max_daily_patients = $6 WHERE id = $7 RETURNING *',
    [full_name, department_id, specialty_id, license_no, years_experience, max_daily_patients, id]
  );
  return rows[0];
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM doctors WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { findAll, findById, create, update, remove };
