const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const Book = require('../models/book.model');

// Turns empty form values into nulls and numbers where the column expects them.
function toRecord(body) {
  return {
    title: body.title.trim(),
    author_id: body.author_id === '' || body.author_id == null ? null : Number(body.author_id),
category_id: body.category_id === '' || body.category_id == null ? null : Number(body.category_id),
isbn: body.isbn || null,
published_year: body.published_year === '' || body.published_year == null ? null : Number(body.published_year),
copies_total: body.copies_total === '' || body.copies_total == null ? null : Number(body.copies_total),
  };
}

exports.list = asyncHandler(async (req, res) => {
  res.json(await Book.findAll(req.query.search));
});

exports.getById = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) throw httpError(404, 'Book not found');
  res.json(book);
});

exports.create = asyncHandler(async (req, res) => {
  const book = await Book.create(toRecord(req.body));
  res.status(201).json(book);
});

exports.update = asyncHandler(async (req, res) => {
  const book = await Book.update(req.params.id, toRecord(req.body));
  if (!book) throw httpError(404, 'Book not found');
  res.json(book);
});

exports.remove = asyncHandler(async (req, res) => {
  const removed = await Book.remove(req.params.id);
  if (!removed) throw httpError(404, 'Book not found');
  res.status(204).end();
});
