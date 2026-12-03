const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const Department = require('../models/department.model');

exports.list = asyncHandler(async (req, res) => {
  res.json(await Department.findAll());
});

exports.create = asyncHandler(async (req, res) => {
  const { name, floor, phone_ext } = req.body;
  const department = await Department.create({ name, floor, phone_ext });
  res.status(201).json(department);
});

exports.update = asyncHandler(async (req, res) => {
  const { name, floor, phone_ext } = req.body;
  const department = await Department.update(req.params.id, { name, floor, phone_ext });
  if (!department) throw httpError(404, 'Department not found');
  res.json(department);
});

exports.remove = asyncHandler(async (req, res) => {
  const removed = await Department.remove(req.params.id);
  if (!removed) throw httpError(404, 'Department not found');
  res.status(204).end();
});
