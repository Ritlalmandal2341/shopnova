const expressAsyncHandler = require('express-async-handler');
const Category = require('../models/Category');
const cloudinary = require('../config/cloudinary');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = expressAsyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort('name');
  res.status(200).json({ success: true, categories });
});

// @desc    Get category by slug
// @route   GET /api/categories/:slug
// @access  Public
const getCategory = expressAsyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }
  res.status(200).json({ success: true, category });
});

// @desc    Create category (Admin)
// @route   POST /api/categories
// @access  Admin
const createCategory = expressAsyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, category });
});

// @desc    Update category (Admin)
// @route   PUT /api/categories/:id
// @access  Admin
const updateCategory = expressAsyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }
  res.status(200).json({ success: true, category });
});

// @desc    Delete category (Admin)
// @route   DELETE /api/categories/:id
// @access  Admin
const deleteCategory = expressAsyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }
  if (category.image?.public_id) {
    await cloudinary.uploader.destroy(category.image.public_id);
  }
  await category.deleteOne();
  res.status(200).json({ success: true, message: 'Category deleted' });
});

module.exports = { getCategories, getCategory, createCategory, updateCategory, deleteCategory };
