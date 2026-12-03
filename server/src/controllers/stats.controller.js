const asyncHandler = require('../utils/asyncHandler');
const Stats = require('../models/stats.model');

exports.dashboard = asyncHandler(async (req, res) => {
  const [summary, upcoming] = await Promise.all([Stats.summary(), Stats.upcoming()]);
  res.json({ summary, upcoming });
});
