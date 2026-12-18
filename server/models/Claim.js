const mongoose = require('mongoose');
const { CLAIM_STATUSES } = require('../utils/constants');

const claimSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    claimant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Copy of the item's reporter, stored so "incoming claims" is one simple indexed query.
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: {
      type: String,
      required: [true, 'Ownership description is required'],
      trim: true,
      minlength: 10,
      maxlength: 1000,
    },
    status: { type: String, enum: CLAIM_STATUSES, default: 'Pending' },
    decisionNote: { type: String, trim: true, maxlength: 300, default: '' },
    decidedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Database-level guarantee: one PENDING claim per user per item (even if two requests race).
claimSchema.index(
  { item: 1, claimant: 1 },
  { unique: true, partialFilterExpression: { status: 'Pending' } }
);
claimSchema.index({ owner: 1, status: 1, createdAt: -1 });
claimSchema.index({ claimant: 1, createdAt: -1 });

claimSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Claim', claimSchema);
