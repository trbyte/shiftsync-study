const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const Doctor = require('../models/doctor.model');

// Turns empty form values into nulls and numbers where the column expects them.
function toRecord(body) {
  return {
    full_name: body.full_name.trim(),
    department_id: body.department_id === '' || body.department_id == null ? null : Number(body.department_id),
specialty_id: body.specialty_id === '' || body.specialty_id == null ? null : Number(body.specialty_id),
license_no: body.license_no || null,
years_experience: body.years_experience === '' || body.years_experience == null ? null : Number(body.years_experience),
max_daily_patients: body.max_daily_patients === '' || body.max_daily_patients == null ? null : Number(body.max_daily_patients),
  };
}

exports.list = asyncHandler(async (req, res) => {
  res.json(await Doctor.findAll(req.query.search));
});

exports.getById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) throw httpError(404, 'Doctor not found');
  res.json(doctor);
});

exports.create = asyncHandler(async (req, res) => {
  const doctor = await Doctor.create(toRecord(req.body));
  res.status(201).json(doctor);
});

exports.update = asyncHandler(async (req, res) => {
  const doctor = await Doctor.update(req.params.id, toRecord(req.body));
  if (!doctor) throw httpError(404, 'Doctor not found');
  res.json(doctor);
});

exports.remove = asyncHandler(async (req, res) => {
  const removed = await Doctor.remove(req.params.id);
  if (!removed) throw httpError(404, 'Doctor not found');
  res.status(204).end();
});
