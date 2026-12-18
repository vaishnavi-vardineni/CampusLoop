import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateLoginForm, validateRegisterForm, validateItemForm, validateClaimForm, validateProfileForm,
} from './validators.js';

describe('client validators', () => {
  it('login: flags bad email and empty password', () => {
    const e = validateLoginForm({ email: 'x', password: '' });
    assert.ok(e.email && e.password);
    assert.deepEqual(validateLoginForm({ email: 'a@b.co', password: 'x' }), {});
  });
  it('register: checks strength and confirmation', () => {
    const e = validateRegisterForm({ name: 'A', email: 'bad', password: 'abc', confirmPassword: 'abd' });
    assert.ok(e.name && e.email && e.password && e.confirmPassword);
    assert.deepEqual(
      validateRegisterForm({ name: 'Asha', email: 'a@b.co', password: 'Passw0rd1', confirmPassword: 'Passw0rd1' }), {});
  });
  it('item: requires category, long description, and no future date', () => {
    const ok = { name: 'Wallet', description: 'Brown leather wallet', category: 'Wallet & Money', location: 'Library', date: '2025-01-01' };
    assert.deepEqual(validateItemForm(ok), {});
    const e = validateItemForm({ ...ok, category: '', description: 'short', date: '2999-01-01' });
    assert.ok(e.category && e.description && e.date);
  });
  it('claim: needs at least 10 characters', () => {
    assert.ok(validateClaimForm({ message: 'short' }).message);
    assert.deepEqual(validateClaimForm({ message: 'It has my name written inside' }), {});
  });
  it('profile: validates phone only when provided', () => {
    assert.deepEqual(validateProfileForm({ name: 'Asha', phone: '' }), {});
    assert.ok(validateProfileForm({ name: 'Asha', phone: 'abc' }).phone);
  });
});
