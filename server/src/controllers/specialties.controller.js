const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const Specialty = require('../models/specialty.model');

exports.list = asyncHandler(async (req, res) => {
  res.json(await Specialty.findAll());
});

exports.create = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const specialty = await Specialty.create({ name, description });
  res.status(201).json(specialty);
});

exports.update = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const specialty = await Specialty.update(req.params.id, { name, description });
  if (!specialty) throw httpError(404, 'Specialty not found');
  res.json(specialty);
});

exports.remove = asyncHandler(async (req, res) => {
  const removed = await Specialty.remove(req.params.id);
  if (!removed) throw httpError(404, 'Specialty not found');
  res.status(204).end();
});
