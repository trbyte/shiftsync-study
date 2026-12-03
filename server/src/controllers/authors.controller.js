const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const Author = require('../models/author.model');

exports.list = asyncHandler(async (req, res) => {
  res.json(await Author.findAll());
});

exports.create = asyncHandler(async (req, res) => {
  const { name, nationality, birth_year } = req.body;
  const author = await Author.create({ name, nationality, birth_year });
  res.status(201).json(author);
});

exports.update = asyncHandler(async (req, res) => {
  const { name, nationality, birth_year } = req.body;
  const author = await Author.update(req.params.id, { name, nationality, birth_year });
  if (!author) throw httpError(404, 'Author not found');
  res.json(author);
});

exports.remove = asyncHandler(async (req, res) => {
  const removed = await Author.remove(req.params.id);
  if (!removed) throw httpError(404, 'Author not found');
  res.status(204).end();
});
