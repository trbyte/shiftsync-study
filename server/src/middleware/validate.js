// Rejects a request whose body is missing any of the listed fields.
function requireFields(...fields) {
  return (req, res, next) => {
    const missing = fields.filter((f) => req.body[f] === undefined || req.body[f] === '');
    if (missing.length) {
      return res.status(400).json({ error: `Missing field(s): ${missing.join(', ')}` });
    }
    next();
  };
}

module.exports = { requireFields };
