const pool = require('../config/db');

async function summary() {
  const { rows } = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM doctors)::int AS doctors,
       (SELECT COUNT(*) FROM patients)::int AS patients,
       (SELECT COUNT(*) FROM appointments WHERE status = 'scheduled')::int AS open_appointments,
       (SELECT COUNT(*) FROM appointments WHERE status = 'scheduled' AND scheduled_for < CURRENT_DATE)::int AS overdue`
  );
  return rows[0];
}

async function upcoming() {
  const { rows } = await pool.query(
    `SELECT e.id, e.scheduled_for, m.full_name AS doctor_name, p.full_name AS patient_name
     FROM appointments e
     JOIN doctors m ON m.id = e.doctor_id
     JOIN patients p ON p.id = e.patient_id
     WHERE e.status = 'scheduled'
     ORDER BY e.scheduled_for
     LIMIT 5`
  );
  return rows;
}

module.exports = { summary, upcoming };
