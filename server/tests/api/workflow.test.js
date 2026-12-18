// End-to-end API tests. They need a running MongoDB and MONGO_URI_TEST in server/.env.
// WARNING: all data in the test database is deleted.
const { getTestUri } = require('../helpers/setup');
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const uri = getTestUri();
const skip = uri ? false : 'MONGO_URI_TEST is not set - API tests skipped';

describe('CampusLoop API workflows', { skip }, () => {
  // Loaded inside before() so a skipped run never touches express/mongoose.
  let app, connectDB, disconnectDB, User, Item, Claim;

  const PASSWORD = 'Passw0rd123';
  const users = {}; // name -> { token, id, email }
  const ctx = {};
  const auth = (who) => ({ Authorization: `Bearer ${users[who].token}` });
  const itemBody = (over = {}) => ({
    type: 'found', name: 'Blue wallet', description: 'Leather wallet with a college ID inside',
    category: 'Wallet & Money', location: 'Library', date: new Date().toISOString(), ...over,
  });

  before(async () => {
    app = require('../../app');
    ({ connectDB, disconnectDB } = require('../../config/db'));
    User = require('../../models/User');
    Item = require('../../models/Item');
    Claim = require('../../models/Claim');
    await connectDB(uri);
    await Promise.all([User.init(), Item.init(), Claim.init()]);
    await Promise.all([User.deleteMany({}), Item.deleteMany({}), Claim.deleteMany({})]);
  });
  after(async () => {
    await Promise.all([User.deleteMany({}), Item.deleteMany({}), Claim.deleteMany({})]);
    await disconnectDB();
  });

  it('1. registers users without exposing the password hash', async () => {
    for (const name of ['alice', 'bob', 'carol']) {
      const res = await request(app).post('/api/auth/register')
        .send({ name: `${name} user`, email: `${name}@test.com`, password: PASSWORD });
      assert.equal(res.status, 201);
      assert.ok(res.body.data.token);
      assert.equal(res.body.data.user.password, undefined);
      users[name] = { token: res.body.data.token, id: res.body.data.user._id, email: `${name}@test.com` };
    }
    const stored = await User.findOne({ email: 'alice@test.com' }).select('+password');
    assert.notEqual(stored.password, PASSWORD);
    assert.ok(stored.password.startsWith('$2'));
  });

  it('1b. rejects duplicate email and weak passwords', async () => {
    let res = await request(app).post('/api/auth/register')
      .send({ name: 'Alice Two', email: 'alice@test.com', password: PASSWORD });
    assert.equal(res.status, 409);
    res = await request(app).post('/api/auth/register').send({ name: 'Dan', email: 'dan@test.com', password: 'short' });
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.password);
  });

  it('2/3. logs in, rejects wrong credentials, protects /me', async () => {
    let res = await request(app).post('/api/auth/login').send({ email: 'alice@test.com', password: PASSWORD });
    assert.equal(res.status, 200);
    assert.ok(res.body.data.token);
    res = await request(app).post('/api/auth/login').send({ email: 'alice@test.com', password: 'WrongPass1' });
    assert.equal(res.status, 401);
    res = await request(app).post('/api/auth/login').send({ email: 'ghost@test.com', password: PASSWORD });
    assert.equal(res.status, 401);
    res = await request(app).get('/api/auth/me');
    assert.equal(res.status, 401);
    res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-token');
    assert.equal(res.status, 401);
    res = await request(app).get('/api/auth/me').set(auth('alice'));
    assert.equal(res.body.data.user.email, 'alice@test.com');
  });

  it('12a. dashboard works on an empty database (all zeros)', async () => {
    const res = await request(app).get('/api/dashboard/stats').set(auth('alice'));
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.data.stats,
      { totalItems: 0, lostItems: 0, foundItems: 0, pendingClaims: 0, returnedItems: 0 });
    assert.deepEqual(res.body.data.recentActivity, []);
  });

  it('4. creates lost and found items; rejects invalid input', async () => {
    let res = await request(app).post('/api/items').set(auth('alice'))
      .send(itemBody({ type: 'lost', name: 'Black umbrella', category: 'Other', location: 'Canteen' }));
    assert.equal(res.status, 201);
    ctx.lostId = res.body.data.item._id;

    res = await request(app).post('/api/items').set(auth('bob')).send(itemBody());
    assert.equal(res.status, 201);
    ctx.foundId = res.body.data.item._id;
    assert.equal(res.body.data.item.status, 'Open');

    res = await request(app).post('/api/items').set(auth('bob')).send(itemBody({ name: '', category: 'Nope' }));
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.name && res.body.errors.category);

    res = await request(app).post('/api/items').send(itemBody());
    assert.equal(res.status, 401);
  });

  it('6. searches and filters, and returns an empty list for no matches', async () => {
    let res = await request(app).get('/api/items?search=wallet').set(auth('carol'));
    assert.equal(res.body.data.items.length, 1);
    res = await request(app).get('/api/items?type=lost').set(auth('carol'));
    assert.equal(res.body.data.items[0].name, 'Black umbrella');
    res = await request(app).get('/api/items?category=Other&location=canteen').set(auth('carol'));
    assert.equal(res.body.data.pagination.total, 1);
    res = await request(app).get('/api/items?status=Returned').set(auth('carol'));
    assert.equal(res.body.data.items.length, 0);
    res = await request(app).get('/api/items?search=zzzz').set(auth('carol'));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.pagination.total, 0);
    res = await request(app).get('/api/items?category=Bogus').set(auth('carol'));
    assert.equal(res.status, 400);
    res = await request(app).get('/api/items/not-an-id').set(auth('carol'));
    assert.equal(res.status, 400);
  });

  it('7. lets owners edit/delete and blocks everyone else', async () => {
    let res = await request(app).put(`/api/items/${ctx.foundId}`).set(auth('alice')).send(itemBody());
    assert.equal(res.status, 403);
    res = await request(app).delete(`/api/items/${ctx.foundId}`).set(auth('alice'));
    assert.equal(res.status, 403);

    res = await request(app).put(`/api/items/${ctx.foundId}`).set(auth('bob')).send(itemBody({ name: 'Blue leather wallet' }));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.item.name, 'Blue leather wallet');

    res = await request(app).post('/api/items').set(auth('bob')).send(itemBody({ name: 'Temp item' }));
    const tempId = res.body.data.item._id;
    res = await request(app).delete(`/api/items/${tempId}`).set(auth('bob'));
    assert.equal(res.status, 200);
    res = await request(app).get(`/api/items/${tempId}`).set(auth('bob'));
    assert.equal(res.status, 404);
  });

  it('8. submits a claim and blocks invalid claims', async () => {
    const claim = (who, itemId, message = 'It has my college ID card inside it') =>
      request(app).post('/api/claims').set(auth(who)).send({ itemId, message });

    let res = await claim('alice', ctx.foundId);
    assert.equal(res.status, 201);
    ctx.aliceClaim = res.body.data.claim._id;
    assert.equal(res.body.data.claim.owner.email, undefined, 'email hidden until approval');

    assert.equal((await claim('alice', ctx.foundId)).status, 409, 'duplicate pending claim');
    assert.equal((await claim('bob', ctx.foundId)).status, 403, 'own item');
    assert.equal((await claim('bob', ctx.lostId)).status, 400, 'lost items cannot be claimed');
    assert.equal((await claim('carol', ctx.foundId, 'short')).status, 400, 'message too short');

    res = await claim('carol', ctx.foundId);
    assert.equal(res.status, 201);
    ctx.carolClaim = res.body.data.claim._id;

    res = await request(app).get('/api/claims/incoming?status=Pending').set(auth('bob'));
    assert.equal(res.body.data.claims.length, 2);
    res = await request(app).get('/api/claims/mine').set(auth('alice'));
    assert.equal(res.body.data.claims.length, 1);
  });

  it('11. blocks unauthorized claim decisions', async () => {
    for (const who of ['alice', 'carol']) {
      const res = await request(app).patch(`/api/claims/${ctx.aliceClaim}/decision`)
        .set(auth(who)).send({ decision: 'approve' });
      assert.equal(res.status, 403);
    }
    const res = await request(app).patch(`/api/claims/${ctx.aliceClaim}/decision`).send({ decision: 'approve' });
    assert.equal(res.status, 401);
    const bad = await request(app).patch(`/api/claims/${ctx.aliceClaim}/decision`)
      .set(auth('bob')).send({ decision: 'maybe' });
    assert.equal(bad.status, 400);
  });

  it('9. approves a claim: item Returned, other pending claims rejected', async () => {
    let res = await request(app).patch(`/api/claims/${ctx.aliceClaim}/decision`)
      .set(auth('bob')).send({ decision: 'approve' });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.claim.status, 'Approved');
    assert.equal(res.body.data.claim.claimant.email, 'alice@test.com', 'email shared after approval');

    const item = await Item.findById(ctx.foundId);
    assert.equal(item.status, 'Returned');
    assert.equal(String(item.returnedTo), users.alice.id);
    assert.equal((await Claim.findById(ctx.carolClaim)).status, 'Rejected');

    res = await request(app).patch(`/api/claims/${ctx.carolClaim}/decision`)
      .set(auth('bob')).send({ decision: 'approve' });
    assert.equal(res.status, 409, 'cannot decide twice');

    res = await request(app).post('/api/claims').set(auth('carol'))
      .send({ itemId: ctx.foundId, message: 'Trying to claim a returned item' });
    assert.equal(res.status, 409);

    res = await request(app).put(`/api/items/${ctx.foundId}`).set(auth('bob')).send(itemBody());
    assert.equal(res.status, 409, 'returned items are locked');
  });

  it('10. rejects a claim and keeps the item open', async () => {
    let res = await request(app).post('/api/items').set(auth('bob')).send(itemBody({ name: 'Silver bottle', category: 'Bottles & Lunchboxes' }));
    const id = res.body.data.item._id;
    res = await request(app).post('/api/claims').set(auth('carol')).send({ itemId: id, message: 'It is my bottle with a sticker' });
    const claimId = res.body.data.claim._id;
    res = await request(app).patch(`/api/claims/${claimId}/decision`).set(auth('bob')).send({ decision: 'reject', note: 'Details did not match' });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.claim.status, 'Rejected');
    assert.equal((await Item.findById(id)).status, 'Open');

    // After a rejection the same user may submit a new claim
    res = await request(app).post('/api/claims').set(auth('carol')).send({ itemId: id, message: 'Second attempt with more details' });
    assert.equal(res.status, 201);
    res = await request(app).delete(`/api/claims/${res.body.data.claim._id}`).set(auth('carol'));
    assert.equal(res.status, 200, 'claimant can withdraw a pending claim');
  });

  it('5. lets the owner mark a lost item as recovered (found items cannot use this)', async () => {
    let res = await request(app).patch(`/api/items/${ctx.lostId}/status`).set(auth('bob')).send({ status: 'Returned' });
    assert.equal(res.status, 403);
    res = await request(app).patch(`/api/items/${ctx.lostId}/status`).set(auth('alice')).send({ status: 'Returned' });
    assert.equal(res.body.data.item.status, 'Returned');
    res = await request(app).patch(`/api/items/${ctx.foundId}/status`).set(auth('bob')).send({ status: 'Open' });
    assert.equal(res.status, 400);
  });

  it('12b. dashboard statistics match the database', async () => {
    const res = await request(app).get('/api/dashboard/stats').set(auth('bob'));
    const expected = {
      totalItems: await Item.countDocuments(),
      lostItems: await Item.countDocuments({ type: 'lost' }),
      foundItems: await Item.countDocuments({ type: 'found' }),
      returnedItems: await Item.countDocuments({ status: 'Returned' }),
      pendingClaims: await Claim.countDocuments({ status: 'Pending' }),
    };
    assert.deepEqual(res.body.data.stats, expected);
    assert.equal(expected.returnedItems, 2);
    assert.ok(res.body.data.recentActivity.length > 0);
  });

  it('profile update works and validates', async () => {
    let res = await request(app).put('/api/users/me').set(auth('alice')).send({ name: 'Alice Updated', department: 'CSE', phone: '' });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.name, 'Alice Updated');
    res = await request(app).put('/api/users/me').set(auth('alice')).send({ name: 'A' });
    assert.equal(res.status, 400);
  });

  it('deleting an item removes its claims', async () => {
    await request(app).delete(`/api/items/${ctx.foundId}`).set(auth('bob'));
    assert.equal(await Claim.countDocuments({ item: ctx.foundId }), 0);
  });
});
