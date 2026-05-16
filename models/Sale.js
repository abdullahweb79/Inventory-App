const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  productName: {
    type: String,
    required: true  // snapshot at time of sale
  },
  productCategory: {
    type: String,
    required: true
  },
  color: {
    type: String,
    required: [true, 'Color is required'],
    trim: true,
    lowercase: true
  },
  quantitySold: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1']
  },
  costPrice: {
    type: Number,
    required: true
  },
  sellingPrice: {
    type: Number,
    required: true
  },
  totalRevenue: {
    type: Number,
    required: true
  },
  totalCost: {
    type: Number,
    required: true
  },
  profit: {
    type: Number,
    required: true
  },
  notes: {
    type: String,
    trim: true
  },
  saleDate: {
    type: Date,
    default: Date.now
  },
  recordedBy: {
    type: String,
    default: 'Admin'
  }
}, {
  timestamps: true
});

// ─── Pre-save: Calculate financials ──────────────────────────────────────────
saleSchema.pre('save', function (next) {
  this.totalRevenue = this.sellingPrice * this.quantitySold;
  this.totalCost = this.costPrice * this.quantitySold;
  this.profit = this.totalRevenue - this.totalCost;
  next();
});

// ─── Statics: Daily Sales ─────────────────────────────────────────────────────
saleSchema.statics.getDailySales = function (date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return this.find({ saleDate: { $gte: start, $lte: end } }).populate('product');
};

// ─── Statics: Total Profit ────────────────────────────────────────────────────
saleSchema.statics.getTotalProfit = async function () {
  const result = await this.aggregate([
    { $group: { _id: null, totalProfit: { $sum: '$profit' }, totalRevenue: { $sum: '$totalRevenue' } } }
  ]);
  return result[0] || { totalProfit: 0, totalRevenue: 0 };
};

// ─── Statics: Sales By Date Range ─────────────────────────────────────────────
saleSchema.statics.getByDateRange = function (startDate, endDate) {
  return this.find({
    saleDate: {
      $gte: new Date(startDate),
      $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
    }
  }).populate('product').sort({ saleDate: -1 });
};

module.exports = mongoose.model('Sale', saleSchema);
