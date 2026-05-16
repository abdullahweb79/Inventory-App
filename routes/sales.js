const express = require('express');
const router = express.Router();
const Sale = require('../models/Sale');
const Product = require('../models/Product');

// GET all sales
router.get('/', async (req, res) => {
  try {
    const { startDate, endDate, category } = req.query;
    let sales;

    if (startDate && endDate) {
      sales = await Sale.getByDateRange(startDate, endDate);
    } else {
      sales = await Sale.find().sort({ saleDate: -1 }).limit(100).populate('product');
    }

    if (category) {
      sales = sales.filter(s => s.productCategory === category);
    }

    const totalRevenue = sales.reduce((sum, s) => sum + s.totalRevenue, 0);
    const totalProfit = sales.reduce((sum, s) => sum + s.profit, 0);
    const totalItems = sales.reduce((sum, s) => sum + s.quantitySold, 0);

    const categories = ['shirt', 'pants', 'maxi', 'dress', 'skirt', 'jacket', 'top', 'jeans', 'kurta', 'dupatta', 'other'];

    res.render('sales/index', {
      title: 'Sales',
      sales,
      totalRevenue,
      totalProfit,
      totalItems,
      filters: { startDate, endDate, category },
      categories
    });
  } catch (err) {
    req.flash('error', 'Failed to load sales');
    res.redirect('/');
  }
});

// GET record sale form
router.get('/new', async (req, res) => {
  try {
    const products = await Product.find({ isActive: true });
    // Only products with stock
    const inStockProducts = products.filter(p => p.totalQuantity > 0);
    res.render('sales/new', { title: 'Record Sale', products: inStockProducts });
  } catch (err) {
    req.flash('error', 'Failed to load form');
    res.redirect('/sales');
  }
});

// POST record sale
router.post('/', async (req, res) => {
  try {
    const { productId, color, quantitySold, saleDate, notes } = req.body;
    const product = await Product.findById(productId);

    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/sales/new');
    }

    const qty = parseInt(quantitySold);

    // Reduce stock (will throw if insufficient)
    await product.reduceStock(color, qty);

    const sale = new Sale({
      product: product._id,
      productName: product.name,
      productCategory: product.category,
      color,
      quantitySold: qty,
      costPrice: product.costPrice,
      sellingPrice: product.sellingPrice,
      totalRevenue: product.sellingPrice * qty,
      totalCost: product.costPrice * qty,
      profit: (product.sellingPrice - product.costPrice) * qty,
      notes,
      saleDate: saleDate ? new Date(saleDate) : new Date(),
      recordedBy: req.session.user?.displayName || 'Admin'
    });

    await sale.save();
    req.flash('success', `Sale recorded! ${qty} × ${product.name} (${color}) sold. Profit: Rs. ${sale.profit}`);
    res.redirect('/sales');
  } catch (err) {
    req.flash('error', err.message);
    res.redirect('/sales/new');
  }
});

// DELETE sale (undo - restores stock)
router.delete('/:id', async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) { req.flash('error', 'Sale not found'); return res.redirect('/sales'); }

    // Restore stock
    const product = await Product.findById(sale.product);
    if (product) {
      await product.addStock(sale.color, sale.quantitySold);
    }

    await Sale.findByIdAndDelete(req.params.id);
    req.flash('success', 'Sale deleted and stock restored');
    res.redirect('/sales');
  } catch (err) {
    req.flash('error', 'Failed to delete sale');
    res.redirect('/sales');
  }
});

module.exports = router;
