/**
 * seed.js — Run once to set up default admin user + sample products
 * Usage: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing_inventory';

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  // Create admin user
  const existing = await User.findOne({ username: 'admin' });
  if (!existing) {
    await User.create({ username: 'admin', password: 'admin123', displayName: 'Maryam Emporium', role: 'admin' });
    console.log('👤 Admin user created — username: admin, password: ahmad1199');
  } else {
    console.log('👤 Admin user already exists');
  }

  // Sample products
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany([
      {
        name: 'Floral Maxi Dress',
        category: 'maxi',
        costPrice: 800,
        sellingPrice: 1500,
        description: 'Summer floral print maxi dress',
        lowStockThreshold: 3,
        colorStock: [
          { color: 'red', quantity: 5 },
          { color: 'blue', quantity: 3 },
          { color: 'white', quantity: 4 }
        ]
      },
      {
        name: 'Classic Cotton Shirt',
        category: 'shirt',
        costPrice: 400,
        sellingPrice: 900,
        description: 'Everyday cotton formal shirt',
        lowStockThreshold: 5,
        colorStock: [
          { color: 'white', quantity: 10 },
          { color: 'black', quantity: 8 },
          { color: 'blue', quantity: 6 }
        ]
      },
      {
        name: 'Slim Fit Jeans',
        category: 'jeans',
        costPrice: 1000,
        sellingPrice: 2200,
        description: 'Slim fit denim jeans',
        lowStockThreshold: 4,
        colorStock: [
          { color: 'navy', quantity: 7 },
          { color: 'black', quantity: 5 }
        ]
      },
      {
        name: 'Embroidered Kurta',
        category: 'kurta',
        costPrice: 600,
        sellingPrice: 1400,
        description: 'Hand embroidered lawn kurta',
        lowStockThreshold: 3,
        colorStock: [
          { color: 'pink', quantity: 4 },
          { color: 'green', quantity: 2 },
          { color: 'yellow', quantity: 3 }
        ]
      },
      {
        name: 'A-Line Skirt',
        category: 'skirt',
        costPrice: 500,
        sellingPrice: 1100,
        lowStockThreshold: 3,
        colorStock: [
          { color: 'black', quantity: 2 },
          { color: 'maroon', quantity: 1 }
        ]
      }
    ]);
    console.log('📦 5 sample products created');
  } else {
    console.log('📦 Products already exist, skipping sample data');
  }

  console.log('\n🚀 Seed complete! You can now run: npm start');
  console.log('   Login with: admin / admin123\n');
  await mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });
