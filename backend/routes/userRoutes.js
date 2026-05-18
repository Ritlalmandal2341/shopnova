const express = require('express');
const router = express.Router();
const {
  getAllUsers, getUserById, updateProfile, uploadAvatar,
  addAddress, updateAddress, deleteAddress, toggleWishlist, toggleUserActive,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const { uploadAvatar: uploadAvatarMiddleware } = require('../middleware/upload');

router.use(protect);

router.get('/', authorize('admin'), getAllUsers);
router.get('/:id', authorize('admin'), getUserById);
router.put('/profile', updateProfile);
router.put('/avatar', uploadAvatarMiddleware, uploadAvatar);
router.post('/addresses', addAddress);
router.put('/addresses/:addressId', updateAddress);
router.delete('/addresses/:addressId', deleteAddress);
router.post('/wishlist/:productId', toggleWishlist);
router.put('/:id/toggle-active', authorize('admin'), toggleUserActive);

module.exports = router;
