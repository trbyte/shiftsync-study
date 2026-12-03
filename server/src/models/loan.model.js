const pool = require('../config/db');

async function findAll(status) {
  const { rows } = await pool.query(
    `SELECT e.id, e.loaned_on, e.due_on, e.returned_on, e.fine_amount, e.status,
            m.title AS book_name, p.full_name AS member_name,
            (e.status = 'active' AND e.due_on < CURRENT_DATE) AS overdue
     FROM loans e
     JOIN books m ON m.id = e.book_id
     JOIN members p ON p.id = e.member_id
     WHERE ($1::text IS NULL OR e.status = $1)
     ORDER BY e.due_on`,
    [status || null]
  );
  return rows;
}

async function create({ book_id, member_id, due_on, fine_amount }) {
  const { rows } = await pool.query(
    'INSERT INTO loans (book_id, member_id, due_on, fine_amount) VALUES ($1, $2, $3, $4) RETURNING *',
    [book_id, member_id, due_on, fine_amount]
  );
  return rows[0];
}

async function markClosed(id) {
  const { rows } = await pool.query(
    `UPDATE loans SET returned_on = CURRENT_DATE, status = 'returned'
     WHERE id = $1 AND status = 'active'
     RETURNING *`,
    [id]
  );
  return rows[0];
}

async function changeDueDate(id, due_on) {
  const { rows } = await pool.query(
    'UPDATE loans SET due_on = $1 WHERE id = $2 RETURNING *',
    [due_on, id]
  );
  return rows[0];
}

module.exports = { findAll, create, markClosed, changeDueDate };
