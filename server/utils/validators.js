const ApiError = require('./ApiError');
const { CATEGORIES, ITEM_TYPES, ITEM_STATUSES } = require('./constants');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s()]{7,15}$/;
const OBJECT_ID_RE = /^[a-f\d]{24}$/i;

// Only accept real strings (blocks objects like { "$ne": "" } used in NoSQL injection).
const str = (v) => (typeof v === 'string' ? v.trim() : '');

function finish(errors, value) {
  if (Object.keys(errors).length > 0) throw new ApiError(400, 'Validation failed', errors);
  return value;
}

function checkLength(errors, field, label, value, min, max) {
  if (value.length < min) errors[field] = `${label} must be at least ${min} characters`;
  else if (value.length > max) errors[field] = `${label} must be ${max} characters or fewer`;
}

function checkPassword(errors, password) {
  if (typeof password !== 'string' || password.length < 8) {
    errors.password = 'Password must be at least 8 characters';
  } else if (password.length > 72) {
    errors.password = 'Password must be 72 characters or fewer'; // bcrypt ignores bytes after 72
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Password must contain at least one letter and one number';
  }
}

function validateRegister(body = {}) {
  const errors = {};
  const name = str(body.name);
  const email = str(body.email).toLowerCase();
  checkLength(errors, 'name', 'Name', name, 2, 60);
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address';
  checkPassword(errors, body.password);
  return finish(errors, { name, email, password: body.password });
}

function validateLogin(body = {}) {
  const errors = {};
  const email = str(body.email).toLowerCase();
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address';
  if (typeof body.password !== 'string' || body.password.length === 0) {
    errors.password = 'Password is required';
  }
  return finish(errors, { email, password: body.password });
}

// Returns a Date or null. Dates up to 24h ahead are accepted to avoid time-zone surprises.
function parseItemDate(value) {
  if (typeof value !== 'string' && !(value instanceof Date)) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

function validateItem(body = {}, { requireType = false } = {}) {
  const errors = {};
  const value = {
    name: str(body.name),
    description: str(body.description),
    category: str(body.category),
    location: str(body.location),
  };
  if (requireType) {
    value.type = str(body.type);
    if (!ITEM_TYPES.includes(value.type)) errors.type = 'Type must be "lost" or "found"';
  }
  checkLength(errors, 'name', 'Item name', value.name, 2, 100);
  checkLength(errors, 'description', 'Description', value.description, 10, 1000);
  checkLength(errors, 'location', 'Location', value.location, 2, 100);
  if (!CATEGORIES.includes(value.category)) errors.category = 'Choose a valid category';

  const date = parseItemDate(body.date);
  if (!date) errors.date = 'Enter a valid date';
  else if (date.getTime() > Date.now() + 24 * 60 * 60 * 1000) errors.date = 'Date cannot be in the future';
  else value.date = date;

  return finish(errors, value);
}

function validateStatusUpdate(body = {}) {
  const status = str(body.status);
  const errors = {};
  if (!ITEM_STATUSES.includes(status)) errors.status = `Status must be one of: ${ITEM_STATUSES.join(', ')}`;
  return finish(errors, { status });
}

function validateClaim(body = {}) {
  const errors = {};
  const itemId = str(body.itemId);
  const message = str(body.message);
  if (!OBJECT_ID_RE.test(itemId)) errors.itemId = 'A valid item is required';
  checkLength(errors, 'message', 'Ownership description', message, 10, 1000);
  return finish(errors, { itemId, message });
}

function validateDecision(body = {}) {
  const errors = {};
  const decision = str(body.decision);
  const note = str(body.note);
  if (!['approve', 'reject'].includes(decision)) errors.decision = 'Decision must be "approve" or "reject"';
  if (note.length > 300) errors.note = 'Note must be 300 characters or fewer';
  return finish(errors, { decision, note });
}

function validateProfile(body = {}) {
  const errors = {};
  const name = str(body.name);
  const department = str(body.department);
  const phone = str(body.phone);
  checkLength(errors, 'name', 'Name', name, 2, 60);
  if (department.length > 80) errors.department = 'Department must be 80 characters or fewer';
  if (phone && !PHONE_RE.test(phone)) errors.phone = 'Enter a valid phone number';
  return finish(errors, { name, department, phone });
}

module.exports = {
  EMAIL_RE,
  validateRegister,
  validateLogin,
  validateItem,
  validateStatusUpdate,
  validateClaim,
  validateDecision,
  validateProfile,
};
