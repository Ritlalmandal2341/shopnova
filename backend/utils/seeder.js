require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');

const categories = [
  { name: 'Electronics', description: 'Latest gadgets and electronics', slug: 'electronics' },
  { name: 'Clothing', description: 'Fashion for everyone', slug: 'clothing' },
  { name: 'Books', description: 'Books across all genres', slug: 'books' },
  { name: 'Home & Kitchen', description: 'Everything for your home', slug: 'home-kitchen' },
  { name: 'Sports', description: 'Sports and outdoor gear', slug: 'sports' },
];

const seedData = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany();
  await Category.deleteMany();
  await Product.deleteMany();

  console.log('🗑️  Cleared existing data');

  // Create admin user
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@shopnova.com',
    password: 'Admin@1234',
    role: 'admin',
    isEmailVerified: true,
  });

  // Create test user
  await User.create({
    name: 'Test User',
    email: 'user@shopnova.com',
    password: 'User@1234',
    role: 'user',
    isEmailVerified: true,
  });

  console.log('👤 Users seeded');

  // Create categories
  const createdCategories = await Category.insertMany(categories);
  console.log('📂 Categories seeded');

  const electronics = createdCategories.find((c) => c.slug === 'electronics');
  const clothing = createdCategories.find((c) => c.slug === 'clothing');
  const books = createdCategories.find((c) => c.slug === 'books');

  const products = [
    {
      name: 'Wireless Noise Cancelling Headphones',
      slug: 'wireless-noise-cancelling-headphones',
      description: 'Premium over-ear headphones with 30-hour battery life and active noise cancellation. Crystal clear audio with deep bass and high-fidelity sound.',
      shortDescription: 'Premium ANC headphones with 30hr battery',
      price: 4999,
      discountPrice: 3499,
      category: electronics._id,
      brand: 'SoundPro',
      stock: 50,
      sku: 'ELEC-001',
      isFeatured: true,
      images: [{ public_id: 'headphones', url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400' }],
      tags: ['headphones', 'wireless', 'audio'],
      ratings: { average: 4.5, count: 128 },
      createdBy: admin._id,
    },
    {
      name: 'Smartphone Pro Max 256GB',
      slug: 'smartphone-pro-max-256gb',
      description: 'The ultimate smartphone experience with a 6.7-inch AMOLED display, 108MP camera, 5G connectivity, and 4500mAh battery.',
      shortDescription: '6.7" AMOLED, 108MP camera, 5G',
      price: 79999,
      discountPrice: 69999,
      category: electronics._id,
      brand: 'TechX',
      stock: 30,
      sku: 'ELEC-002',
      isFeatured: true,
      images: [{ public_id: 'phone', url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400' }],
      tags: ['smartphone', '5g', 'camera'],
      ratings: { average: 4.8, count: 312 },
      createdBy: admin._id,
    },
    {
      name: 'Laptop UltraBook 14"',
      slug: 'laptop-ultrabook-14',
      description: 'Thin and light laptop with Intel Core i7, 16GB RAM, 512GB SSD, and 14-inch FHD IPS display. All-day battery life.',
      shortDescription: 'i7, 16GB RAM, 512GB SSD ultrabook',
      price: 74999,
      discountPrice: 64999,
      category: electronics._id,
      brand: 'LaptopX',
      stock: 20,
      sku: 'ELEC-003',
      isFeatured: true,
      images: [{ public_id: 'laptop', url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400' }],
      tags: ['laptop', 'ultrabook', 'i7'],
      ratings: { average: 4.6, count: 89 },
      createdBy: admin._id,
    },
    {
      name: 'Smart Watch Series 8',
      slug: 'smart-watch-series-8',
      description: 'Advanced smartwatch with ECG monitoring, GPS, sleep tracking, and 2-day battery. Water resistant up to 50m.',
      shortDescription: 'ECG, GPS, sleep tracking smartwatch',
      price: 24999,
      discountPrice: 19999,
      category: electronics._id,
      brand: 'WristTech',
      stock: 45,
      sku: 'ELEC-004',
      isFeatured: true,
      images: [{ public_id: 'watch', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400' }],
      tags: ['smartwatch', 'fitness', 'health'],
      ratings: { average: 4.4, count: 203 },
      createdBy: admin._id,
    },
    {
      name: "Men's Premium Cotton T-Shirt",
      slug: 'mens-premium-cotton-tshirt',
      description: 'Ultra-soft 100% organic cotton t-shirt. Pre-shrunk, double-stitched, available in 12 colors and sizes XS-3XL.',
      shortDescription: '100% organic cotton premium tee',
      price: 799,
      discountPrice: 499,
      category: clothing._id,
      brand: 'StyleCo',
      stock: 200,
      sku: 'CLO-001',
      isFeatured: false,
      images: [{ public_id: 'tshirt', url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400' }],
      tags: ['tshirt', 'cotton', 'casual'],
      ratings: { average: 4.2, count: 456 },
      createdBy: admin._id,
    },
    {
      name: 'JavaScript: The Good Parts',
      slug: 'javascript-the-good-parts',
      description: "Douglas Crockford's classic guide to JavaScript best practices and design patterns. Essential reading for every developer.",
      shortDescription: 'Classic JS guide by Douglas Crockford',
      price: 699,
      discountPrice: 0,
      category: books._id,
      brand: "O'Reilly",
      stock: 100,
      sku: 'BOOK-001',
      isFeatured: false,
      images: [{ public_id: 'jsbook', url: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400' }],
      tags: ['javascript', 'programming', 'book'],
      ratings: { average: 4.7, count: 789 },
      createdBy: admin._id,
    },
    {
      name: 'Wireless Gaming Mouse',
      slug: 'wireless-gaming-mouse',
      description: 'High-precision wireless gaming mouse with 25600 DPI optical sensor, 70-hour battery, RGB lighting and 6 programmable buttons.',
      shortDescription: '25600 DPI wireless RGB gaming mouse',
      price: 3499,
      discountPrice: 2799,
      category: electronics._id,
      brand: 'GameTech',
      stock: 75,
      sku: 'ELEC-005',
      isFeatured: true,
      images: [{ public_id: 'mouse', url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400' }],
      tags: ['gaming', 'mouse', 'wireless'],
      ratings: { average: 4.5, count: 167 },
      createdBy: admin._id,
    },
    {
      name: 'Running Shoes Pro X',
      slug: 'running-shoes-pro-x',
      description: 'Lightweight performance running shoes with responsive foam cushioning, breathable mesh upper, and durable rubber outsole. Perfect for marathon training.',
      shortDescription: 'Lightweight foam cushion running shoes',
      price: 4999,
      discountPrice: 3799,
      category: createdCategories.find((c) => c.slug === 'sports')._id,
      brand: 'RunFast',
      stock: 60,
      sku: 'SPT-001',
      isFeatured: false,
      images: [{ public_id: 'shoes', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400' }],
      tags: ['running', 'shoes', 'sports'],
      ratings: { average: 4.3, count: 234 },
      createdBy: admin._id,
    },
  ];

  await Product.insertMany(products);
  console.log('📦 Products seeded');

  console.log('\n✅ Database seeded successfully!');
  console.log('👤 Admin: admin@shopnova.com / Admin@1234');
  console.log('👤 User:  user@shopnova.com  / User@1234');
  process.exit(0);
};

seedData().catch((err) => {
  console.error('❌ Seeding error:', err);
  process.exit(1);
});
