const pool = require('../config/db');

async function findAll() {
  const { rows } = await pool.query(
    `SELECT p.id, p.full_name, p.email, p.phone, p.blood_type, p.registered_on,
            (SELECT COUNT(*) FROM appointments e WHERE e.patient_id = p.id AND e.status = 'scheduled')::int AS open_appointments
     FROM patients p
     ORDER BY p.full_name`
  );
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM patients WHERE id = $1', [id]);
  return rows[0];
}

async function findHistory(id) {
  const { rows } = await pool.query(
    `SELECT e.id, e.booked_on, e.scheduled_for, e.completed_on, e.fee_amount, e.status, m.full_name AS doctor_name
     FROM appointments e
     JOIN doctors m ON m.id = e.doctor_id
     WHERE e.patient_id = $1
     ORDER BY e.booked_on DESC`,
    [id]
  );
  return rows;
}

async function create({ full_name, email, phone, blood_type }) {
  const { rows } = await pool.query(
    'INSERT INTO patient_records (full_name, email, phone, blood_type) VALUES ($1, $2, $3, $4) RETURNING *',
    [full_name, email, phone, blood_type]
  );
  return rows[0];
}

async function update(id, { full_name, email, phone, blood_type }) {
  const { rows } = await pool.query(
    'UPDATE patients SET full_name = $1, email = $2, phone = $3, blood_type = $4 WHERE id = $5 RETURNING *',
    [full_name, email, phone, blood_type, id]
  );
  return rows[0];
}

module.exports = { findAll, findById, findHistory, create, update };
