const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const Patient = require('../models/patient.model');

function toRecord(body) {
  return {
    full_name: body.full_name.trim(),
    email: body.email.trim().toLowerCase(),
    phone: body.phone || null,
    blood_type: body.blood_type || 'unknown',
  };
}

exports.list = asyncHandler(async (req, res) => {
  res.json(await Patient.findAll());
});

exports.getById = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (!patient) throw httpError(404, 'Patient not found');
  const history = await Patient.findHistory(req.params.id);
  res.json({ ...patient, history });
});

exports.create = asyncHandler(async (req, res) => {
  const patient = await Patient.create(toRecord(req.body));
  res.status(201).json(patient);
});

exports.update = asyncHandler(async (req, res) => {
  const patient = await Patient.update(req.params.id, toRecord(req.body));
  if (!patient) throw httpError(404, 'Patient not found');
  res.json(patient);
});
