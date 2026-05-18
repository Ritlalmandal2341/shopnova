const express = require('express');
const router = express.Router();
const {
  getCart, addToCart, updateCartItem, removeFromCart,
  saveForLater, applyCoupon, removeCoupon, clearCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', getCart);
router.post('/', addToCart);
router.put('/:itemId', updateCartItem);
router.delete('/', clearCart);
router.delete('/:itemId', removeFromCart);
router.put('/:itemId/save-for-later', saveForLater);
router.post('/coupon', applyCoupon);
router.delete('/coupon', removeCoupon);

module.exports = router;
