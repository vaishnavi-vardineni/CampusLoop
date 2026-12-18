const Item = require('../models/Item');
const Claim = require('../models/Claim');
const asyncHandler = require('../utils/asyncHandler');
const { validateProfile } = require('../utils/validators');

const getProfile = asyncHandler(async (req, res) => {
  const [itemsReported, claimsSubmitted] = await Promise.all([
    Item.countDocuments({ reportedBy: req.user._id }),
    Claim.countDocuments({ claimant: req.user._id }),
  ]);
  res.json({ success: true, data: { user: req.user, stats: { itemsReported, claimsSubmitted } } });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, department, phone } = validateProfile(req.body);
  req.user.name = name;
  req.user.department = department;
  req.user.phone = phone;
  await req.user.save();
  res.json({ success: true, data: { user: req.user } });
});

module.exports = { getProfile, updateProfile };
