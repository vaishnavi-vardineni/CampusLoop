const mongoose = require('mongoose');
const { CATEGORIES, ITEM_TYPES, ITEM_STATUSES } = require('../utils/constants');

const itemSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ITEM_TYPES, required: [true, 'Item type is required'] },
    name: { type: String, required: [true, 'Item name is required'], trim: true, minlength: 2, maxlength: 100 },
    description: { type: String, required: [true, 'Description is required'], trim: true, minlength: 10, maxlength: 1000 },
    category: { type: String, enum: CATEGORIES, required: [true, 'Category is required'] },
    location: { type: String, required: [true, 'Location is required'], trim: true, minlength: 2, maxlength: 100 },
    date: { type: Date, required: [true, 'Date is required'] }, // date lost or date found
    status: { type: String, enum: ITEM_STATUSES, default: 'Open' },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    returnedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    returnedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

itemSchema.index({ type: 1, status: 1, createdAt: -1 }); // listing + filters
itemSchema.index({ reportedBy: 1, createdAt: -1 }); // "my items"
itemSchema.index({ category: 1 });

itemSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Item', itemSchema);
