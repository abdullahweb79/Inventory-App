const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Sale = require('../models/Sale');

// GET product colors by ID (for sale form)
router.get('/product/:id/colors', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Not found' });
    const available = product.colorStock.filter(cs => cs.quantity > 0);
    res.json({
      colors: available,
      costPrice: product.costPrice,
      sellingPrice: product.sellingPrice,
      profitPerItem: product.profitPerItem
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET dashboard stats (for live refresh)
router.get('/stats', async (req, res) => {
  try {
    const products = await Product.find({ isActive: true });
    const today = new Date();
    const start = new Date(today.setHours(0, 0, 0, 0));
    const end = new Date(today.setHours(23, 59, 59, 999));
    const todaySales = await Sale.find({ saleDate: { $gte: start, $lte: end } });

    res.json({
      totalProducts: products.length,
      totalStock: products.reduce((s, p) => s + p.totalQuantity, 0),
      lowStockCount: products.filter(p => p.isLowStock).length,
      todayProfit: todaySales.reduce((s, x) => s + x.profit, 0),
      todayItems: todaySales.reduce((s, x) => s + x.quantitySold, 0)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
