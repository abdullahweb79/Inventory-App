const mongoose = require('mongoose');

const colorStockSchema = new mongoose.Schema({
  color: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  }
});

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
    enum: ['shirt', 'pants', 'maxi', 'dress', 'skirt', 'jacket', 'top', 'jeans', 'kurta', 'dupatta', 'other']
  },
  costPrice: {
    type: Number,
    required: [true, 'Cost price is required'],
    min: 0
  },
  sellingPrice: {
    type: Number,
    required: [true, 'Selling price is required'],
    min: 0
  },
  colorStock: [colorStockSchema],
  lowStockThreshold: {
    type: Number,
    default: 5
  },
  description: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ─── Virtual: Total Quantity ──────────────────────────────────────────────────
productSchema.virtual('totalQuantity').get(function () {
  return this.colorStock.reduce((sum, cs) => sum + cs.quantity, 0);
});

// ─── Virtual: Profit Per Item ─────────────────────────────────────────────────
productSchema.virtual('profitPerItem').get(function () {
  return this.sellingPrice - this.costPrice;
});

// ─── Virtual: Is Low Stock ────────────────────────────────────────────────────
productSchema.virtual('isLowStock').get(function () {
  return this.totalQuantity <= this.lowStockThreshold && this.totalQuantity > 0;
});

// ─── Virtual: Is Out Of Stock ─────────────────────────────────────────────────
productSchema.virtual('isOutOfStock').get(function () {
  return this.totalQuantity === 0;
});

// ─── Method: Reduce Stock ─────────────────────────────────────────────────────
productSchema.methods.reduceStock = function (color, qty) {
  const colorEntry = this.colorStock.find(
    cs => cs.color.toLowerCase() === color.toLowerCase()
  );
  if (!colorEntry) throw new Error(`Color "${color}" not found for this product`);
  if (colorEntry.quantity < qty) throw new Error(`Insufficient stock. Available: ${colorEntry.quantity}`);
  colorEntry.quantity -= qty;
  return this.save();
};

// ─── Method: Add Stock ────────────────────────────────────────────────────────
productSchema.methods.addStock = function (color, qty) {
  const colorEntry = this.colorStock.find(
    cs => cs.color.toLowerCase() === color.toLowerCase()
  );
  if (colorEntry) {
    colorEntry.quantity += qty;
  } else {
    this.colorStock.push({ color: color.toLowerCase(), quantity: qty });
  }
  return this.save();
};

module.exports = mongoose.model('Product', productSchema);
