const pool = require('../config/db');

async function findAll(search) {
  const { rows } = await pool.query(
    `SELECT m.id, m.title, m.isbn, m.published_year, m.copies_total,
            a.name AS author_name, c.name AS category_name,
            (SELECT COUNT(*) FROM loans e WHERE e.book_id = m.id AND e.status = 'active')::int AS open_loans
     FROM books m
     JOIN authors a ON a.id = m.author_id
     LEFT JOIN categories c ON c.id = m.category_id
     WHERE ($1::text IS NULL OR m.title ILIKE $1)
     ORDER BY m.title`,
    [search ? `%${search}%` : null]
  );
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query(
    `SELECT m.*, a.name AS author_name, c.name AS category_name
     FROM books m
     JOIN authors a ON a.id = m.author_id
     LEFT JOIN categories c ON c.id = m.category_id
     WHERE m.id = $1`,
    [id]
  );
  return rows[0];
}

async function create({ title, author_id, category_id, isbn, published_year, copies_total }) {
  const { rows } = await pool.query(
    'INSERT INTO books (title, author_id, category_id, isbn, published_year, copies_total) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
    [title, author_id, category_id, isbn, published_year, copies_total]
  );
  return rows[0];
}

async function update(id, { title, author_id, category_id, isbn, published_year, copies_total }) {
  const { rows } = await pool.query(
    'UPDATE books SET title = $1, author_id = $2, category_id = $3, isbn = $4, published_year = $5, copies_total = $6 WHERE id = $7 RETURNING *',
    [title, author_id, category_id, isbn, published_year, copies_total, id]
  );
  return rows[0];
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM book_catalog WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { findAll, findById, create, update, remove };
