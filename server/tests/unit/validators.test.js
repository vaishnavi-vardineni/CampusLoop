const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const v = require('../../utils/validators');

const catchErr = (fn) => {
  try { fn(); } catch (e) { return e; }
  return null;
};

describe('validateRegister', () => {
  it('accepts valid input and normalises the email', () => {
    const out = v.validateRegister({ name: '  Asha  ', email: 'ASHA@Mail.com ', password: 'Passw0rdX' });
    assert.deepEqual(out, { name: 'Asha', email: 'asha@mail.com', password: 'Passw0rdX' });
  });
  it('rejects short names, bad emails and weak passwords', () => {
    const e = catchErr(() => v.validateRegister({ name: 'A', email: 'nope', password: 'abc' }));
    assert.equal(e.statusCode, 400);
    assert.ok(e.errors.name && e.errors.email && e.errors.password);
  });
  it('requires a letter and a number in the password', () => {
    assert.ok(catchErr(() => v.validateRegister({ name: 'Asha', email: 'a@b.co', password: 'onlyletters' })).errors.password);
    assert.ok(catchErr(() => v.validateRegister({ name: 'Asha', email: 'a@b.co', password: '12345678' })).errors.password);
  });
  it('rejects non-string values (NoSQL injection attempt)', () => {
    const e = catchErr(() => v.validateLogin({ email: { $ne: '' }, password: { $ne: '' } }));
    assert.ok(e.errors.email && e.errors.password);
  });
});

describe('validateItem', () => {
  const base = {
    type: 'lost', name: 'Blue wallet', description: 'Leather wallet with cards inside',
    category: 'Wallet & Money', location: 'Library', date: '2025-01-10',
  };
  it('accepts a valid item', () => {
    const out = v.validateItem(base, { requireType: true });
    assert.equal(out.type, 'lost');
    assert.ok(out.date instanceof Date);
  });
  it('rejects bad category, short description and future dates', () => {
    const future = new Date(Date.now() + 5 * 86400000).toISOString();
    const e = catchErr(() => v.validateItem({ ...base, category: 'Nope', description: 'short', date: future }));
    assert.ok(e.errors.category && e.errors.description && e.errors.date);
  });
  it('requires a valid type only when asked', () => {
    assert.ok(catchErr(() => v.validateItem({ ...base, type: 'x' }, { requireType: true })).errors.type);
    assert.equal(catchErr(() => v.validateItem({ ...base, type: 'x' })), null);
  });
});

describe('claim, decision and profile validators', () => {
  it('validateClaim needs a valid id and a 10+ char message', () => {
    assert.ok(catchErr(() => v.validateClaim({ itemId: '123', message: 'short' })).errors.itemId);
    const out = v.validateClaim({ itemId: 'a'.repeat(24), message: 'It has my name inside the cover' });
    assert.equal(out.itemId.length, 24);
  });
  it('validateDecision only allows approve or reject', () => {
    assert.ok(catchErr(() => v.validateDecision({ decision: 'maybe' })).errors.decision);
    assert.equal(v.validateDecision({ decision: 'approve' }).decision, 'approve');
  });
  it('validateProfile checks the phone format', () => {
    assert.ok(catchErr(() => v.validateProfile({ name: 'Asha', phone: 'abc' })).errors.phone);
    assert.equal(v.validateProfile({ name: 'Asha', phone: '+91 98765 43210' }).phone, '+91 98765 43210');
  });
});
