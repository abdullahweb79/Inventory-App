const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// GET all products
router.get('/', async (req, res) => {
  try {
    const { search, category, color, sort } = req.query;
    let query = { isActive: true };

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    if (category) query.category = category;

    let products = await Product.find(query).sort({ createdAt: -1 });

    // Filter by color (post-query since it's nested)
    if (color) {
      products = products.filter(p =>
        p.colorStock.some(cs => cs.color.toLowerCase() === color.toLowerCase() && cs.quantity > 0)
      );
    }

    // Sort
    if (sort === 'price_asc') products.sort((a, b) => a.sellingPrice - b.sellingPrice);
    if (sort === 'price_desc') products.sort((a, b) => b.sellingPrice - a.sellingPrice);
    if (sort === 'stock_asc') products.sort((a, b) => a.totalQuantity - b.totalQuantity);

    const categories = ['shirt', 'pants', 'maxi', 'dress', 'skirt', 'jacket', 'top', 'jeans', 'kurta', 'dupatta', 'other'];

    res.render('products/index', {
      title: 'Products',
      products,
      categories,
      filters: { search, category, color, sort }
    });
  } catch (err) {
    req.flash('error', 'Failed to load products');
    res.redirect('/');
  }
});

// GET add product form
router.get('/add', (req, res) => {
  const categories = ['shirt', 'pants', 'maxi', 'dress', 'skirt', 'jacket', 'top', 'jeans', 'kurta', 'dupatta', 'other'];
  res.render('products/add', { title: 'Add Product', categories });
});

// POST create product
router.post('/', async (req, res) => {
  try {
    const { name, category, costPrice, sellingPrice, description, lowStockThreshold, colors, quantities } = req.body;

    // Build color stock array
    const colorStock = [];
    const colorsArr = Array.isArray(colors) ? colors : [colors];
    const quantitiesArr = Array.isArray(quantities) ? quantities : [quantities];

    colorsArr.forEach((color, i) => {
      if (color && color.trim()) {
        colorStock.push({
          color: color.trim().toLowerCase(),
          quantity: parseInt(quantitiesArr[i]) || 0
        });
      }
    });

    const product = new Product({
      name,
      category,
      costPrice: parseFloat(costPrice),
      sellingPrice: parseFloat(sellingPrice),
      description,
      lowStockThreshold: parseInt(lowStockThreshold) || 5,
      colorStock
    });

    await product.save();
    req.flash('success', `Product "${name}" added successfully!`);
    res.redirect('/products');
  } catch (err) {
    req.flash('error', err.message);
    res.redirect('/products/add');
  }
});

// GET edit product
router.get('/:id/edit', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) { req.flash('error', 'Product not found'); return res.redirect('/products'); }
    const categories = ['shirt', 'pants', 'maxi', 'dress', 'skirt', 'jacket', 'top', 'jeans', 'kurta', 'dupatta', 'other'];
    res.render('products/edit', { title: 'Edit Product', product, categories });
  } catch (err) {
    req.flash('error', 'Product not found');
    res.redirect('/products');
  }
});

// PUT update product
router.put('/:id', async (req, res) => {
  try {
    const { name, category, costPrice, sellingPrice, description, lowStockThreshold, colors, quantities } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) { req.flash('error', 'Product not found'); return res.redirect('/products'); }

    product.name = name;
    product.category = category;
    product.costPrice = parseFloat(costPrice);
    product.sellingPrice = parseFloat(sellingPrice);
    product.description = description;
    product.lowStockThreshold = parseInt(lowStockThreshold) || 5;

    const colorsArr = Array.isArray(colors) ? colors : [colors];
    const quantitiesArr = Array.isArray(quantities) ? quantities : [quantities];
    product.colorStock = [];
    colorsArr.forEach((color, i) => {
      if (color && color.trim()) {
        product.colorStock.push({ color: color.trim().toLowerCase(), quantity: parseInt(quantitiesArr[i]) || 0 });
      }
    });

    await product.save();
    req.flash('success', 'Product updated successfully!');
    res.redirect('/products');
  } catch (err) {
    req.flash('error', err.message);
    res.redirect(`/products/${req.params.id}/edit`);
  }
});

// DELETE product (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, { isActive: false });
    req.flash('success', 'Product removed successfully');
    res.redirect('/products');
  } catch (err) {
    req.flash('error', 'Failed to delete product');
    res.redirect('/products');
  }
});

// GET single product detail
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) { req.flash('error', 'Product not found'); return res.redirect('/products'); }

    const Sale = require('../models/Sale');
    const sales = await Sale.find({ product: product._id }).sort({ saleDate: -1 }).limit(20);

    res.render('products/detail', { title: product.name, product, sales });
  } catch (err) {
    req.flash('error', 'Failed to load product');
    res.redirect('/products');
  }
});

module.exports = router;
