const pool = require('../config/db');

async function findAll() {
  const { rows } = await pool.query(
    `SELECT p.id, p.full_name, p.email, p.phone, p.membership_type, p.joined_on,
            (SELECT COUNT(*) FROM loans e WHERE e.member_id = p.id AND e.status = 'active')::int AS open_loans
     FROM members p
     ORDER BY p.full_name`
  );
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM members WHERE id = $1', [id]);
  return rows[0];
}

async function findHistory(id) {
  const { rows } = await pool.query(
    `SELECT e.id, e.loaned_on, e.due_on, e.returned_on, e.fine_amount, e.status, m.title AS book_name
     FROM loans e
     JOIN books m ON m.id = e.book_id
     WHERE e.member_id = $1
     ORDER BY e.loaned_on DESC`,
    [id]
  );
  return rows;
}

async function create({ full_name, email, phone, membership_type }) {
  const { rows } = await pool.query(
    'INSERT INTO members (full_name, phone, membership_type) VALUES ($1, $2, $3) RETURNING *',
    [full_name, phone, membership_type]
  );
  return rows[0];
}

async function update(id, { full_name, email, phone, membership_type }) {
  const { rows } = await pool.query(
    'UPDATE members SET full_name = $1, email = $2, phone_number = $3, membership_type = $4 WHERE id = $5 RETURNING *',
    [full_name, email, phone, membership_type, id]
  );
  return rows[0];
}

module.exports = { findAll, findById, findHistory, create, update };
