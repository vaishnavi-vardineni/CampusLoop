// Development-only demo data.  Usage:
//   npm run seed            -> only seeds an EMPTY database
//   npm run seed -- --force -> deletes ALL users, items and claims first, then seeds
const env = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

const DEMO_PASSWORD = 'Password@123';
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

async function seed() {
  if (env.nodeEnv === 'production') throw new Error('Refusing to seed in production');
  await connectDB(env.mongoUri);

  const force = process.argv.includes('--force');
  if (!force && (await User.exists({}))) {
    console.log('Database already has users. Re-run with "-- --force" to wipe and reseed.');
    return;
  }
  if (force) await Promise.all([User.deleteMany({}), Item.deleteMany({}), Claim.deleteMany({})]);

  const [aarav, diya, kabir] = await Promise.all(
    [
      { name: 'Aarav Sharma', email: 'aarav@campusloop.test', department: 'Computer Science' },
      { name: 'Diya Reddy', email: 'diya@campusloop.test', department: 'Electronics' },
      { name: 'Kabir Khan', email: 'kabir@campusloop.test', department: 'Mechanical' },
    ].map((u) => User.create({ ...u, password: DEMO_PASSWORD }))
  );

  const [wallet, idCard, bottle, earbuds, umbrella, notebook] = await Item.create([
    { type: 'lost', name: 'Navy blue leather wallet', description: 'Contains college ID and two debit cards. Lost after the evening lab session.', category: 'Wallet & Money', location: 'Main Block, Lab 3', date: daysAgo(2), reportedBy: aarav._id },
    { type: 'found', name: 'Student ID card', description: 'ID card of a final-year student found near the canteen entrance. Photo is visible.', category: 'ID Card', location: 'Canteen', date: daysAgo(1), reportedBy: diya._id },
    { type: 'found', name: 'Steel water bottle', description: 'Silver steel bottle with a green cap and a small dent near the base.', category: 'Bottles & Lunchboxes', location: 'Library', date: daysAgo(3), reportedBy: kabir._id },
    { type: 'lost', name: 'White wireless earbuds', description: 'White charging case with a blue sticker of a mountain on the lid.', category: 'Electronics', location: 'Bus Stop', date: daysAgo(4), reportedBy: diya._id },
    { type: 'found', name: 'Black folding umbrella', description: 'Compact black umbrella with a wooden handle, left on a bench.', category: 'Other', location: 'Sports Ground', date: daysAgo(6), reportedBy: aarav._id },
    { type: 'found', name: 'Data Structures notebook', description: 'Blue spiral notebook with handwritten notes on trees and graphs.', category: 'Books & Stationery', location: 'Seminar Hall', date: daysAgo(5), reportedBy: aarav._id },
  ]);

  await Claim.create([
    { item: idCard._id, claimant: kabir._id, owner: diya._id, message: 'It is my ID card. The roll number ends with 42 and the photo shows me with glasses.' },
    { item: bottle._id, claimant: aarav._id, owner: kabir._id, message: 'My bottle: there is a sticker of a cricket bat under the cap and the dent is on the left side.' },
  ]);

  // One completed return so the dashboard has a "Returned" example.
  const approved = await Claim.create({
    item: notebook._id, claimant: diya._id, owner: aarav._id,
    message: 'My notebook. My name is written on the last page and it has a chai stain on the cover.',
  });
  approved.status = 'Approved';
  approved.decidedAt = new Date();
  await approved.save();
  await Item.updateOne({ _id: notebook._id }, { status: 'Returned', returnedTo: diya._id, returnedAt: new Date() });

  console.log('Seeded demo data. Demo logins (development only):');
  console.log(`  aarav@campusloop.test / ${DEMO_PASSWORD}`);
  console.log(`  diya@campusloop.test  / ${DEMO_PASSWORD}`);
  console.log(`  kabir@campusloop.test / ${DEMO_PASSWORD}`);
  void wallet; void earbuds; void umbrella;
}

seed()
  .catch((err) => {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
