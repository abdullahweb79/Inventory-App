const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Sale = require('../models/Sale');

router.get('/', async (req, res) => {
  try {
    const products = await Product.find({ isActive: true });

    // Compute totals
    const totalProducts = products.length;
    const totalStock = products.reduce((sum, p) => sum + p.totalQuantity, 0);
    const lowStockProducts = products.filter(p => p.isLowStock);
    const outOfStockProducts = products.filter(p => p.isOutOfStock);

    // Today's sales
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    const todaySales = await Sale.find({ saleDate: { $gte: startOfDay, $lte: endOfDay } });
    const todayRevenue = todaySales.reduce((sum, s) => sum + s.totalRevenue, 0);
    const todayProfit = todaySales.reduce((sum, s) => sum + s.profit, 0);
    const todayItemsSold = todaySales.reduce((sum, s) => sum + s.quantitySold, 0);

    // Total all-time
    const allSales = await Sale.find();
    const totalRevenue = allSales.reduce((sum, s) => sum + s.totalRevenue, 0);
    const totalProfit = allSales.reduce((sum, s) => sum + s.profit, 0);
    const totalItemsSold = allSales.reduce((sum, s) => sum + s.quantitySold, 0);

    // Recent sales (last 10)
    const recentSales = await Sale.find()
      .sort({ saleDate: -1 })
      .limit(10)
      .populate('product');

    // Last 7 days profit chart data
    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStart = new Date(d.setHours(0, 0, 0, 0));
      const dayEnd = new Date(d.setHours(23, 59, 59, 999));
      const daySales = await Sale.find({ saleDate: { $gte: dayStart, $lte: dayEnd } });
      const dayProfit = daySales.reduce((sum, s) => sum + s.profit, 0);
      chartData.push({
        label: dayStart.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        profit: dayProfit
      });
    }

    // Category breakdown
    const categoryMap = {};
    products.forEach(p => {
      if (!categoryMap[p.category]) categoryMap[p.category] = 0;
      categoryMap[p.category] += p.totalQuantity;
    });

    res.render('dashboard', {
      title: 'Dashboard',
      totalProducts,
      totalStock,
      lowStockProducts,
      outOfStockProducts,
      todayRevenue,
      todayProfit,
      todayItemsSold,
      totalRevenue,
      totalProfit,
      totalItemsSold,
      recentSales,
      chartData: JSON.stringify(chartData),
      categoryMap: JSON.stringify(categoryMap)
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load dashboard');
    res.render('dashboard', { title: 'Dashboard', error: err.message });
  }
});

module.exports = router;
