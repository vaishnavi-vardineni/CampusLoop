// Pure business rules for claims (no database access), so they are easy to unit test.
// `item` and `claim` can be Mongoose documents or plain objects.

const same = (a, b) => String(a) === String(b);

function canSubmitClaim({ item, userId, hasPendingClaim }) {
  if (!item) return { ok: false, status: 404, message: 'Item not found' };
  if (item.type !== 'found') {
    return { ok: false, status: 400, message: 'Claims can only be submitted for found items' };
  }
  if (same(item.reportedBy, userId)) {
    return { ok: false, status: 403, message: 'You cannot claim an item you reported yourself' };
  }
  if (item.status !== 'Open') {
    return { ok: false, status: 409, message: 'This item has already been returned' };
  }
  if (hasPendingClaim) {
    return { ok: false, status: 409, message: 'You already have a pending claim for this item' };
  }
  return { ok: true };
}

function canDecideClaim({ claim, userId }) {
  if (!claim) return { ok: false, status: 404, message: 'Claim not found' };
  if (!same(claim.owner, userId)) {
    return { ok: false, status: 403, message: 'Only the item owner can decide on this claim' };
  }
  if (claim.status !== 'Pending') {
    return { ok: false, status: 409, message: 'This claim has already been decided' };
  }
  return { ok: true };
}

module.exports = { canSubmitClaim, canDecideClaim };
