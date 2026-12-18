const ApiError = require('../utils/ApiError');

const OBJECT_ID_RE = /^[a-f\d]{24}$/i;

// Rejects malformed ids early with a clear 400 instead of a Mongoose CastError.
module.exports = (param = 'id') => (req, res, next) => {
  if (!OBJECT_ID_RE.test(req.params[param])) return next(new ApiError(400, 'Invalid id'));
  return next();
};
