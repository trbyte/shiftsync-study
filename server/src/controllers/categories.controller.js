const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const Category = require('../models/category.model');

exports.list = asyncHandler(async (req, res) => {
  res.json(await Category.findAll());
});

exports.create = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const category = await Category.create({ name, description });
  res.status(201).json(category);
});

exports.update = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const category = await Category.update(req.params.id, { name, description });
  if (!category) throw httpError(404, 'Category not found');
  res.json(category);
});

exports.remove = asyncHandler(async (req, res) => {
  const removed = await Category.remove(req.params.id);
  if (!removed) throw httpError(404, 'Category not found');
  res.status(204).end();
});
