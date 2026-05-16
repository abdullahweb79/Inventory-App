const express = require('express');
const router = express.Router();
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

// GET reports page
router.get('/', async (req, res) => {
  try {
    const products = await Product.find({ isActive: true });
    const allSales = await Sale.find().sort({ saleDate: -1 });

    // Daily breakdown (last 30 days)
    const dailyMap = {};
    allSales.forEach(sale => {
      const dateKey = new Date(sale.saleDate).toLocaleDateString('en-PK');
      if (!dailyMap[dateKey]) dailyMap[dateKey] = { revenue: 0, profit: 0, items: 0, count: 0 };
      dailyMap[dateKey].revenue += sale.totalRevenue;
      dailyMap[dateKey].profit += sale.profit;
      dailyMap[dateKey].items += sale.quantitySold;
      dailyMap[dateKey].count++;
    });

    // Top selling products
    const productSalesMap = {};
    allSales.forEach(sale => {
      const key = sale.productName;
      if (!productSalesMap[key]) productSalesMap[key] = { name: key, qty: 0, revenue: 0, profit: 0 };
      productSalesMap[key].qty += sale.quantitySold;
      productSalesMap[key].revenue += sale.totalRevenue;
      productSalesMap[key].profit += sale.profit;
    });
    const topProducts = Object.values(productSalesMap).sort((a, b) => b.qty - a.qty).slice(0, 10);

    const totalRevenue = allSales.reduce((s, x) => s + x.totalRevenue, 0);
    const totalProfit = allSales.reduce((s, x) => s + x.profit, 0);
    const totalItemsSold = allSales.reduce((s, x) => s + x.quantitySold, 0);
    const totalStock = products.reduce((s, p) => s + p.totalQuantity, 0);

    res.render('reports/index', {
      title: 'Reports',
      dailyMap,
      topProducts,
      totalRevenue,
      totalProfit,
      totalItemsSold,
      totalStock,
      totalProducts: products.length,
      lowStockProducts: products.filter(p => p.isLowStock),
      outOfStockProducts: products.filter(p => p.isOutOfStock)
    });
  } catch (err) {
    req.flash('error', 'Failed to generate report');
    res.redirect('/');
  }
});

// GET export PDF
router.get('/export/pdf', async (req, res) => {
  try {
    const sales = await Sale.find().sort({ saleDate: -1 }).limit(200);
    const products = await Product.find({ isActive: true });

    const doc = new PDFDocument({ margin: 40 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="inventory-report.pdf"');
    doc.pipe(res);

    // Header
    doc.fontSize(22).fillColor('#1a1a2e').text('Clothing Inventory Report', { align: 'center' });
    doc.fontSize(10).fillColor('#666').text(`Generated: ${new Date().toLocaleString('en-PK')}`, { align: 'center' });
    doc.moveDown(1.5);

    // Summary
    doc.fontSize(14).fillColor('#1a1a2e').text('Summary', { underline: true });
    doc.moveDown(0.5);
    const totalRevenue = sales.reduce((s, x) => s + x.totalRevenue, 0);
    const totalProfit = sales.reduce((s, x) => s + x.profit, 0);
    const totalItems = sales.reduce((s, x) => s + x.quantitySold, 0);
    const totalStock = products.reduce((s, p) => s + p.totalQuantity, 0);

    doc.fontSize(11).fillColor('#333');
    doc.text(`Total Products: ${products.length}`);
    doc.text(`Total Stock Remaining: ${totalStock} units`);
    doc.text(`Total Items Sold: ${totalItems}`);
    doc.text(`Total Revenue: Rs. ${totalRevenue.toLocaleString()}`);
    doc.text(`Total Profit: Rs. ${totalProfit.toLocaleString()}`);
    doc.moveDown(1.5);

    // Products table
    doc.fontSize(14).fillColor('#1a1a2e').text('Current Stock', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(9).fillColor('#555');
    doc.text('PRODUCT | CATEGORY | COST | PRICE | STOCK | STATUS', { continued: false });
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke('#ddd');
    doc.moveDown(0.3);

    products.forEach(p => {
      const status = p.isOutOfStock ? 'OUT' : p.isLowStock ? 'LOW' : 'OK';
      doc.fontSize(9).fillColor('#333').text(
        `${p.name} | ${p.category} | Rs.${p.costPrice} | Rs.${p.sellingPrice} | ${p.totalQuantity} | ${status}`
      );
    });

    doc.moveDown(1.5);

    // Sales table
    doc.fontSize(14).fillColor('#1a1a2e').text('Recent Sales (Last 200)', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(9).fillColor('#555').text('DATE | PRODUCT | COLOR | QTY | REVENUE | PROFIT');
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke('#ddd');
    doc.moveDown(0.3);

    sales.forEach(s => {
      doc.fontSize(8).fillColor('#333').text(
        `${new Date(s.saleDate).toLocaleDateString('en-PK')} | ${s.productName} | ${s.color} | ${s.quantitySold} | Rs.${s.totalRevenue} | Rs.${s.profit}`
      );
    });

    doc.end();
  } catch (err) {
    req.flash('error', 'Failed to export PDF');
    res.redirect('/reports');
  }
});

// GET export Excel
router.get('/export/excel', async (req, res) => {
  try {
    const sales = await Sale.find().sort({ saleDate: -1 });
    const products = await Product.find({ isActive: true });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Clothing Inventory System';
    workbook.created = new Date();

    // ── Sheet 1: Sales ──
    const salesSheet = workbook.addWorksheet('Sales');
    salesSheet.columns = [
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Product', key: 'product', width: 20 },
      { header: 'Category', key: 'category', width: 12 },
      { header: 'Color', key: 'color', width: 12 },
      { header: 'Qty Sold', key: 'qty', width: 10 },
      { header: 'Cost Price', key: 'costPrice', width: 12 },
      { header: 'Selling Price', key: 'sellingPrice', width: 14 },
      { header: 'Revenue (Rs)', key: 'revenue', width: 14 },
      { header: 'Profit (Rs)', key: 'profit', width: 12 }
    ];
    salesSheet.getRow(1).font = { bold: true };
    salesSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1a1a2e' } };
    salesSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    sales.forEach(s => {
      salesSheet.addRow({
        date: new Date(s.saleDate).toLocaleDateString('en-PK'),
        product: s.productName,
        category: s.productCategory,
        color: s.color,
        qty: s.quantitySold,
        costPrice: s.costPrice,
        sellingPrice: s.sellingPrice,
        revenue: s.totalRevenue,
        profit: s.profit
      });
    });

    // ── Sheet 2: Inventory ──
    const inventorySheet = workbook.addWorksheet('Inventory');
    inventorySheet.columns = [
      { header: 'Product', key: 'name', width: 22 },
      { header: 'Category', key: 'category', width: 14 },
      { header: 'Cost Price (Rs)', key: 'costPrice', width: 16 },
      { header: 'Selling Price (Rs)', key: 'sellingPrice', width: 18 },
      { header: 'Profit/Item (Rs)', key: 'profit', width: 16 },
      { header: 'Total Stock', key: 'stock', width: 12 },
      { header: 'Status', key: 'status', width: 10 }
    ];
    inventorySheet.getRow(1).font = { bold: true };
    inventorySheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF16213e' } };
    inventorySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    products.forEach(p => {
      const row = inventorySheet.addRow({
        name: p.name,
        category: p.category,
        costPrice: p.costPrice,
        sellingPrice: p.sellingPrice,
        profit: p.profitPerItem,
        stock: p.totalQuantity,
        status: p.isOutOfStock ? 'Out of Stock' : p.isLowStock ? 'Low Stock' : 'In Stock'
      });
      if (p.isOutOfStock) row.getCell('status').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF6B6B' } };
      else if (p.isLowStock) row.getCell('status').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFBE0B' } };
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="inventory-report.xlsx"');
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    req.flash('error', 'Failed to export Excel');
    res.redirect('/reports');
  }
});

module.exports = router;
