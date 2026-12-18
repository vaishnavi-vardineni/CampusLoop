const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { canSubmitClaim, canDecideClaim } = require('../../utils/claimRules');

const found = { type: 'found', status: 'Open', reportedBy: 'owner1' };

describe('canSubmitClaim', () => {
  it('allows a different user to claim an open found item', () => {
    assert.equal(canSubmitClaim({ item: found, userId: 'u2', hasPendingClaim: false }).ok, true);
  });
  it('blocks claiming your own item (403)', () => {
    const r = canSubmitClaim({ item: found, userId: 'owner1', hasPendingClaim: false });
    assert.equal(r.ok, false);
    assert.equal(r.status, 403);
  });
  it('blocks duplicate pending claims (409)', () => {
    assert.equal(canSubmitClaim({ item: found, userId: 'u2', hasPendingClaim: true }).status, 409);
  });
  it('blocks claims on lost items (400) and returned items (409)', () => {
    assert.equal(canSubmitClaim({ item: { ...found, type: 'lost' }, userId: 'u2' }).status, 400);
    assert.equal(canSubmitClaim({ item: { ...found, status: 'Returned' }, userId: 'u2' }).status, 409);
  });
  it('returns 404 when the item is missing', () => {
    assert.equal(canSubmitClaim({ item: null, userId: 'u2' }).status, 404);
  });
});

describe('canDecideClaim', () => {
  const claim = { owner: 'owner1', status: 'Pending' };
  it('lets only the owner decide', () => {
    assert.equal(canDecideClaim({ claim, userId: 'owner1' }).ok, true);
    assert.equal(canDecideClaim({ claim, userId: 'someoneElse' }).status, 403);
  });
  it('blocks deciding twice (409) and unknown claims (404)', () => {
    assert.equal(canDecideClaim({ claim: { ...claim, status: 'Approved' }, userId: 'owner1' }).status, 409);
    assert.equal(canDecideClaim({ claim: null, userId: 'owner1' }).status, 404);
  });
});
