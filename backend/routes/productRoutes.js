const express = require('express');
const router = express.Router();
const {
  getProducts, getProduct, createProduct, updateProduct,
  uploadProductImages, deleteProductImage, deleteProduct,
  getFeaturedProducts, createReview, updateReview, deleteReview,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const { uploadProductImages: uploadMiddleware } = require('../middleware/upload');

// Public routes
router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/:id', getProduct);

// Protected routes
router.post('/:id/reviews', protect, createReview);
router.put('/:id/reviews/:reviewId', protect, updateReview);
router.delete('/:id/reviews/:reviewId', protect, deleteReview);

// Admin routes
router.post('/', protect, authorize('admin'), createProduct);
router.put('/:id', protect, authorize('admin'), updateProduct);
router.put('/:id/images', protect, authorize('admin'), uploadMiddleware, uploadProductImages);
router.delete('/:id/images/:imageId', protect, authorize('admin'), deleteProductImage);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

module.exports = router;
