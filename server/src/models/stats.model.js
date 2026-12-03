const pool = require('../config/db');

async function summary() {
  const { rows } = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM books)::int AS books,
       (SELECT COUNT(*) FROM members)::int AS members,
       (SELECT COUNT(*) FROM loans WHERE status = 'active')::int AS open_loans,
       (SELECT COUNT(*) FROM loans WHERE status = 'active' AND due_on < CURRENT_DATE)::int AS overdue`
  );
  return rows[0];
}

async function upcoming() {
  const { rows } = await pool.query(
    `SELECT e.id, e.due_on, m.title AS book_name, p.full_name AS member_name
     FROM loans e
     JOIN books m ON m.id = e.book_id
     JOIN members p ON p.id = e.member_id
     WHERE e.status = 'active'
     ORDER BY e.due_on
     LIMIT 5`
  );
  return rows;
}

module.exports = { summary, upcoming };
