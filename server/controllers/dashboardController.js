const Item = require('../models/Item');
const Claim = require('../models/Claim');
const asyncHandler = require('../utils/asyncHandler');

const CLAIM_VERB = {
  Pending: (c) => `${c.claimant.name} requested "${c.item.name}"`,
  Approved: (c) => `The claim for "${c.item.name}" was approved`,
  Rejected: (c) => `A claim for "${c.item.name}" was rejected`,
};

// GET /api/dashboard/stats  -> every number is computed from MongoDB on each request.
const getStats = asyncHandler(async (req, res) => {
  const me = req.user._id;

  const [
    totalItems, lostItems, foundItems, returnedItems, pendingClaims,
    myItems, myIncomingPending, myOutgoingPending, recentItems, recentClaims,
  ] = await Promise.all([
    Item.countDocuments(),
    Item.countDocuments({ type: 'lost' }),
    Item.countDocuments({ type: 'found' }),
    Item.countDocuments({ status: 'Returned' }),
    Claim.countDocuments({ status: 'Pending' }),
    Item.countDocuments({ reportedBy: me }),
    Claim.countDocuments({ owner: me, status: 'Pending' }),
    Claim.countDocuments({ claimant: me, status: 'Pending' }),
    Item.find().sort({ createdAt: -1 }).limit(8).populate('reportedBy', 'name'),
    Claim.find().sort({ updatedAt: -1 }).limit(8).populate('item', 'name').populate('claimant', 'name'),
  ]);

  const itemEvents = recentItems
    .filter((i) => i.reportedBy)
    .map((i) => ({
      id: `item-${i._id}`,
      kind: i.type,
      message: `${i.reportedBy.name} reported a ${i.type} item: "${i.name}"`,
      itemId: i._id,
      at: i.createdAt,
    }));

  const claimEvents = recentClaims
    .filter((c) => c.item && c.claimant)
    .map((c) => ({
      id: `claim-${c._id}-${c.status}`,
      kind: 'claim',
      message: CLAIM_VERB[c.status](c),
      itemId: c.item._id,
      at: c.updatedAt,
    }));

  const recentActivity = [...itemEvents, ...claimEvents]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 8);

  res.json({
    success: true,
    data: {
      stats: { totalItems, lostItems, foundItems, pendingClaims, returnedItems },
      mine: { myItems, myIncomingPending, myOutgoingPending },
      recentActivity,
    },
  });
});

module.exports = { getStats };
