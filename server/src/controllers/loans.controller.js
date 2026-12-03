const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const Loan = require('../models/loan.model');

exports.list = asyncHandler(async (req, res) => {
  res.json(await Loan.findAll(req.query.status));
});

exports.create = asyncHandler(async (req, res) => {
  const { book_id, member_id, due_on, fine_amount } = req.body;
  const loan = await Loan.create({
    book_id: Number(book_id),
    member_id: Number(member_id),
    due_on,
    fine_amount: fine_amount ? Number(fine_amount) : 0,
  });
  res.status(201).json(loan);
});

exports.return = asyncHandler(async (req, res) => {
  const loan = await Loan.markClosed(req.params.id);
  if (!loan) throw httpError(409, 'Loan is not open');
  res.json(loan);
});

exports.extend = asyncHandler(async (req, res) => {
  const loan = await Loan.changeDueDate(req.params.id, req.body.due_on);
  if (!loan) throw httpError(404, 'Loan not found');
  res.json(loan);
});
