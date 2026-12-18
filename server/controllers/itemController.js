const Item = require('../models/Item');
const Claim = require('../models/Claim');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { CATEGORIES, ITEM_TYPES, ITEM_STATUSES } = require('../utils/constants');
const { validateItem, validateStatusUpdate } = require('../utils/validators');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const asString = (v) => (typeof v === 'string' ? v.trim() : '');

function enumFilter(value, allowed, label) {
  const v = asString(value);
  if (!v) return null;
  if (!allowed.includes(v)) throw new ApiError(400, `Invalid ${label} filter`);
  return v;
}

// GET /api/items?type=&search=&category=&location=&status=&page=&limit=
const listItems = asyncHandler(async (req, res) => {
  const filter = {};
  const type = enumFilter(req.query.type, ITEM_TYPES, 'type');
  const category = enumFilter(req.query.category, CATEGORIES, 'category');
  const status = enumFilter(req.query.status, ITEM_STATUSES, 'status');
  const search = asString(req.query.search);
  const location = asString(req.query.location);

  if (type) filter.type = type;
  if (category) filter.category = category;
  if (status) filter.status = status;
  if (search) filter.name = { $regex: escapeRegex(search), $options: 'i' };
  if (location) filter.location = { $regex: escapeRegex(location), $options: 'i' };

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);

  const [items, total] = await Promise.all([
    Item.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('reportedBy', 'name department'),
    Item.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
  });
});

// GET /api/items/mine
const myItems = asyncHandler(async (req, res) => {
  const items = await Item.find({ reportedBy: req.user._id })
    .sort({ createdAt: -1 })
    .populate('reportedBy', 'name department');
  res.json({ success: true, data: { items } });
});

// GET /api/items/:id
const getItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id).populate('reportedBy', 'name department');
  if (!item) throw new ApiError(404, 'Item not found');

  const isOwner = item.reportedBy._id.equals(req.user._id);
  let pendingClaims = 0;
  let viewerClaim = null;

  if (item.type === 'found') {
    if (isOwner) {
      pendingClaims = await Claim.countDocuments({ item: item._id, status: 'Pending' });
    } else {
      viewerClaim = await Claim.findOne({ item: item._id, claimant: req.user._id })
        .sort({ createdAt: -1 })
        .select('status createdAt');
    }
  }

  res.json({ success: true, data: { item, isOwner, pendingClaims, viewerClaim } });
});

// POST /api/items
const createItem = asyncHandler(async (req, res) => {
  const values = validateItem(req.body, { requireType: true });
  const item = await Item.create({ ...values, reportedBy: req.user._id });
  await item.populate('reportedBy', 'name department');
  res.status(201).json({ success: true, data: { item } });
});

// Loads an item and makes sure the logged-in user owns it.
async function findOwnedItem(req) {
  const item = await Item.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Item not found');
  if (!item.reportedBy.equals(req.user._id)) {
    throw new ApiError(403, 'You can only change items that you reported');
  }
  return item;
}

// PUT /api/items/:id
const updateItem = asyncHandler(async (req, res) => {
  const item = await findOwnedItem(req);
  if (item.status === 'Returned') throw new ApiError(409, 'Returned items can no longer be edited');

  const values = validateItem(req.body); // type cannot be changed
  item.set(values);
  await item.save();
  await item.populate('reportedBy', 'name department');
  res.json({ success: true, data: { item } });
});

// DELETE /api/items/:id  (also removes the item's claims)
const deleteItem = asyncHandler(async (req, res) => {
  const item = await findOwnedItem(req);
  await Claim.deleteMany({ item: item._id });
  await item.deleteOne();
  res.json({ success: true, data: { message: 'Item deleted' } });
});

// PATCH /api/items/:id/status  (lost items only: owner marks it as recovered)
const updateItemStatus = asyncHandler(async (req, res) => {
  const item = await findOwnedItem(req);
  if (item.type !== 'lost') {
    throw new ApiError(400, 'The status of a found item changes when you approve a claim');
  }
  const { status } = validateStatusUpdate(req.body);
  item.status = status;
  item.returnedAt = status === 'Returned' ? new Date() : null;
  await item.save();
  await item.populate('reportedBy', 'name department');
  res.json({ success: true, data: { item } });
});

module.exports = { listItems, myItems, getItem, createItem, updateItem, deleteItem, updateItemStatus };
