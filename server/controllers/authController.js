const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');
const { validateRegister, validateLogin } = require('../utils/validators');

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = validateRegister(req.body);

  if (await User.exists({ email })) {
    throw new ApiError(409, 'An account with this email already exists', { email: 'Email is already registered' });
  }

  const user = await User.create({ name, email, password });
  res.status(201).json({ success: true, data: { user, token: generateToken(user._id) } });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = validateLogin(req.body);

  // Same message for "no such user" and "wrong password" so attackers cannot probe emails.
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  res.json({ success: true, data: { user, token: generateToken(user._id) } });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

module.exports = { register, login, getMe };
