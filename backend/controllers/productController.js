const expressAsyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const Review = require('../models/Review');
const Category = require('../models/Category');
const cloudinary = require('../config/cloudinary');
const APIFeatures = require('../utils/apiFeatures');

// @desc    Get all products (with search, filter, sort, pagination)
// @route   GET /api/products
// @access  Public
const getProducts = expressAsyncHandler(async (req, res) => {
  const baseQuery = Product.find({ isActive: true }).populate('category', 'name slug');

  const features = new APIFeatures(baseQuery, req.query)
    .search()
    .filter()
    .sort()
    .paginate(12);

  const products = await features.query;
  const total = await Product.countDocuments({ isActive: true });

  res.status(200).json({
    success: true,
    total,
    page: features.page,
    pages: Math.ceil(total / features.limit),
    products,
  });
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
const getProduct = expressAsyncHandler(async (req, res) => {
  const product = await Product.findOne({
    $or: [{ _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }, { slug: req.params.id }],
    isActive: true,
  })
    .populate('category', 'name slug')
    .populate({
      path: 'reviews',
      populate: { path: 'user', select: 'name avatar' },
      options: { sort: { createdAt: -1 } },
    });

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.status(200).json({ success: true, product });
});

// @desc    Create product (Admin)
// @route   POST /api/products
// @access  Admin
const createProduct = expressAsyncHandler(async (req, res) => {
  req.body.createdBy = req.user.id;
  const product = await Product.create(req.body);

  // Update category product count
  await Category.findByIdAndUpdate(product.category, { $inc: { productCount: 1 } });

  res.status(201).json({ success: true, product });
});

// @desc    Update product (Admin)
// @route   PUT /api/products/:id
// @access  Admin
const updateProduct = expressAsyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, product });
});

// @desc    Upload product images (Admin)
// @route   PUT /api/products/:id/images
// @access  Admin
const uploadProductImages = expressAsyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  if (!req.files || req.files.length === 0) {
    res.status(400);
    throw new Error('Please upload at least one image');
  }

  const images = req.files.map((file) => ({
    public_id: file.filename,
    url: file.path,
  }));

  product.images = [...product.images, ...images];
  await product.save();

  res.status(200).json({ success: true, images: product.images });
});

// @desc    Delete product image (Admin)
// @route   DELETE /api/products/:id/images/:imageId
// @access  Admin
const deleteProductImage = expressAsyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const image = product.images.find((img) => img.public_id === req.params.imageId);
  if (image) await cloudinary.uploader.destroy(image.public_id);

  product.images = product.images.filter((img) => img.public_id !== req.params.imageId);
  await product.save();

  res.status(200).json({ success: true, images: product.images });
});

// @desc    Delete product (Admin)
// @route   DELETE /api/products/:id
// @access  Admin
const deleteProduct = expressAsyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Delete images from Cloudinary
  for (const img of product.images) {
    await cloudinary.uploader.destroy(img.public_id);
  }

  await Category.findByIdAndUpdate(product.category, { $inc: { productCount: -1 } });
  await product.deleteOne();

  res.status(200).json({ success: true, message: 'Product deleted' });
});

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
const getFeaturedProducts = expressAsyncHandler(async (req, res) => {
  const products = await Product.find({ isFeatured: true, isActive: true })
    .populate('category', 'name slug')
    .limit(8)
    .sort('-ratings.average');

  res.status(200).json({ success: true, products });
});

// @desc    Create review
// @route   POST /api/products/:id/reviews
// @access  Private
const createReview = expressAsyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const existing = await Review.findOne({ user: req.user.id, product: product._id });
  if (existing) {
    res.status(400);
    throw new Error('You have already reviewed this product');
  }

  const review = await Review.create({
    user: req.user.id,
    product: product._id,
    ...req.body,
  });

  // Recalculate product rating
  const reviews = await Review.find({ product: product._id });
  product.ratings.count = reviews.length;
  product.ratings.average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  await product.save();

  res.status(201).json({ success: true, review });
});

// @desc    Update review
// @route   PUT /api/products/:id/reviews/:reviewId
// @access  Private
const updateReview = expressAsyncHandler(async (req, res) => {
  const review = await Review.findOne({ _id: req.params.reviewId, user: req.user.id });
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  Object.assign(review, req.body);
  await review.save();

  // Recalculate
  const reviews = await Review.find({ product: review.product });
  const product = await Product.findById(review.product);
  product.ratings.average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  await product.save();

  res.status(200).json({ success: true, review });
});

// @desc    Delete review
// @route   DELETE /api/products/:id/reviews/:reviewId
// @access  Private
const deleteReview = expressAsyncHandler(async (req, res) => {
  const review = await Review.findOne({
    _id: req.params.reviewId,
    $or: [{ user: req.user.id }, { _id: req.params.reviewId }],
  });

  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  // Allow admin or owner
  if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this review');
  }

  const productId = review.product;
  await review.deleteOne();

  const reviews = await Review.find({ product: productId });
  const product = await Product.findById(productId);
  if (reviews.length === 0) {
    product.ratings = { average: 0, count: 0 };
  } else {
    product.ratings.count = reviews.length;
    product.ratings.average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }
  await product.save();

  res.status(200).json({ success: true, message: 'Review deleted' });
});

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  uploadProductImages,
  deleteProductImage,
  deleteProduct,
  getFeaturedProducts,
  createReview,
  updateReview,
  deleteReview,
};
