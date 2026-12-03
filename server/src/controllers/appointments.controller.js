const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const Appointment = require('../models/appointment.model');

exports.list = asyncHandler(async (req, res) => {
  res.json(await Appointment.findAll(req.query.status));
});

exports.create = asyncHandler(async (req, res) => {
  const { doctor_id, patient_id, scheduled_for, fee_amount } = req.body;
  const appointment = await Appointment.create({
    doctor_id: Number(doctor_id),
    patient_id: Number(patient_id),
    scheduled_for,
    fee_amount: fee_amount ? Number(fee_amount) : 0,
  });
  res.status(201).json(appointment);
});

exports.complete = asyncHandler(async (req, res) => {
  const appointment = await Appointment.markClosed(req.params.id);
  if (!appointment) throw httpError(409, 'Appointment is not open');
  res.json(appointment);
});

exports.reschedule = asyncHandler(async (req, res) => {
  const appointment = await Appointment.changeDueDate(req.params.id, req.body.scheduled_for);
  if (!appointment) throw httpError(404, 'Appointment not found');
  res.json(appointment);
});
