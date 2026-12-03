const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const Member = require('../models/member.model');

function toRecord(body) {
  return {
    full_name: body.full_name.trim(),
    email: body.email.trim().toLowerCase(),
    phone: body.phone || null,
    membership_type: body.membership_type || 'standard',
  };
}

exports.list = asyncHandler(async (req, res) => {
  res.json(await Member.findAll());
});

exports.getById = asyncHandler(async (req, res) => {
  const member = await Member.findById(req.params.id);
  if (!member) throw httpError(404, 'Member not found');
  const history = await Member.findHistory(req.params.id);
  res.json({ ...member, history });
});

exports.create = asyncHandler(async (req, res) => {
  const member = await Member.create(toRecord(req.body));
  res.status(201).json(member);
});

exports.update = asyncHandler(async (req, res) => {
  const member = await Member.update(req.params.id, toRecord(req.body));
  if (!member) throw httpError(404, 'Member not found');
  res.json(member);
});
