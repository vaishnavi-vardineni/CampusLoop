const Item = require('../models/Item');
const Claim = require('../models/Claim');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { CLAIM_STATUSES } = require('../utils/constants');
const { validateClaim, validateDecision } = require('../utils/validators');
const { canSubmitClaim, canDecideClaim } = require('../utils/claimRules');

const ITEM_FIELDS = 'name type category location status';

function populateClaim(query) {
  return query
    .populate('item', ITEM_FIELDS)
    .populate('owner', 'name email')
    .populate('claimant', 'name email department');
}

// Privacy: the two people only see each other's email after the claim is approved.
function toClaimDto(claim) {
  const obj = claim.toObject();
  if (obj.status !== 'Approved') {
    [obj.owner, obj.claimant].forEach((person) => {
      if (person && typeof person === 'object' && 'email' in person) delete person.email;
    });
  }
  return obj;
}

// POST /api/claims   { itemId, message }
const submitClaim = asyncHandler(async (req, res) => {
  const { itemId, message } = validateClaim(req.body);
  const item = await Item.findById(itemId);
  const hasPendingClaim = item
    ? await Claim.exists({ item: item._id, claimant: req.user._id, status: 'Pending' })
    : false;

  const check = canSubmitClaim({ item, userId: req.user._id, hasPendingClaim: Boolean(hasPendingClaim) });
  if (!check.ok) throw new ApiError(check.status, check.message);

  const claim = await Claim.create({
    item: item._id,
    claimant: req.user._id,
    owner: item.reportedBy,
    message,
  });
  const populated = await populateClaim(Claim.findById(claim._id));
  res.status(201).json({ success: true, data: { claim: toClaimDto(populated) } });
});

// GET /api/claims/mine
const myClaims = asyncHandler(async (req, res) => {
  const claims = await populateClaim(Claim.find({ claimant: req.user._id }).sort({ createdAt: -1 }));
  res.json({ success: true, data: { claims: claims.map(toClaimDto) } });
});

// GET /api/claims/incoming?status=Pending
const incomingClaims = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  if (status) {
    if (!CLAIM_STATUSES.includes(status)) throw new ApiError(400, 'Invalid status filter');
    filter.status = status;
  }
  const claims = await populateClaim(Claim.find(filter).sort({ createdAt: -1 }));
  res.json({ success: true, data: { claims: claims.map(toClaimDto) } });
});

// PATCH /api/claims/:id/decision   { decision: "approve" | "reject", note? }
const decideClaim = asyncHandler(async (req, res) => {
  const { decision, note } = validateDecision(req.body);
  const claim = await Claim.findById(req.params.id);

  const check = canDecideClaim({ claim, userId: req.user._id });
  if (!check.ok) throw new ApiError(check.status, check.message);

  const decidedAt = new Date();

  if (decision === 'reject') {
    // The status filter makes the update atomic: it only succeeds if still Pending.
    const rejected = await Claim.findOneAndUpdate(
      { _id: claim._id, status: 'Pending' },
      { status: 'Rejected', decisionNote: note, decidedAt },
      { new: true }
    );
    if (!rejected) throw new ApiError(409, 'This claim has already been decided');
  } else {
    // 1) Atomically move the item Open -> Returned (fails if someone else got there first).
    const item = await Item.findOneAndUpdate(
      { _id: claim.item, status: 'Open' },
      { status: 'Returned', returnedTo: claim.claimant, returnedAt: decidedAt },
      { new: true }
    );
    if (!item) throw new ApiError(409, 'This item has already been marked as returned');

    // 2) Approve this claim; if it changed in the meantime, undo step 1.
    const approved = await Claim.findOneAndUpdate(
      { _id: claim._id, status: 'Pending' },
      { status: 'Approved', decisionNote: note, decidedAt },
      { new: true }
    );
    if (!approved) {
      await Item.updateOne({ _id: item._id }, { status: 'Open', returnedTo: null, returnedAt: null });
      throw new ApiError(409, 'This claim has already been decided');
    }

    // 3) Resolve every other pending claim for the same item.
    await Claim.updateMany(
      { item: item._id, status: 'Pending', _id: { $ne: claim._id } },
      { status: 'Rejected', decisionNote: 'This item was returned to another claimant.', decidedAt }
    );
  }

  const updated = await populateClaim(Claim.findById(claim._id));
  res.json({ success: true, data: { claim: toClaimDto(updated) } });
});

// DELETE /api/claims/:id   (claimant withdraws a pending claim)
const withdrawClaim = asyncHandler(async (req, res) => {
  const claim = await Claim.findById(req.params.id);
  if (!claim) throw new ApiError(404, 'Claim not found');
  if (!claim.claimant.equals(req.user._id)) throw new ApiError(403, 'You can only withdraw your own claims');
  if (claim.status !== 'Pending') throw new ApiError(409, 'Only pending claims can be withdrawn');
  await claim.deleteOne();
  res.json({ success: true, data: { message: 'Claim withdrawn' } });
});

module.exports = { submitClaim, myClaims, incomingClaims, decideClaim, withdrawClaim };
