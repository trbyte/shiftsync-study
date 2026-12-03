const pool = require('../config/db');

async function findAll(status) {
  const { rows } = await pool.query(
    `SELECT e.id, e.booked_on, e.scheduled_for, e.completed_on, e.fee_amount, e.status,
            m.full_name AS doctor_name, p.full_name AS patient_name,
            (e.status = 'scheduled' AND e.scheduled_for < CURRENT_DATE) AS overdue
     FROM appointments e
     JOIN doctors m ON m.id = e.doctor_id
     JOIN patients p ON p.id = e.patient_id
     WHERE ($1::text IS NULL OR e.status = $1)
     ORDER BY e.scheduled_for`,
    [status || null]
  );
  return rows;
}

async function create({ doctor_id, patient_id, scheduled_for, fee_amount }) {
  const { rows } = await pool.query(
    'INSERT INTO appointments (doctor_id, patient_id, fee_amount) VALUES ($1, $2, $3) RETURNING *',
    [doctor_id, patient_id, fee_amount]
  );
  return rows[0];
}

async function markClosed(id) {
  const { rows } = await pool.query(
    `UPDATE appointments SET completed_on = CURRENT_DATE, status = 'completed'
     WHERE id = $1 AND status = 'scheduled'
     RETURNING *`,
    [id]
  );
  return rows[0];
}

async function changeDueDate(id, scheduled_for) {
  const { rows } = await pool.query(
    'UPDATE appointments SET scheduled_for = $1 WHERE id = $2 RETURNING *',
    [scheduled_for, id]
  );
  return rows[0];
}

module.exports = { findAll, create, markClosed, changeDueDate };
