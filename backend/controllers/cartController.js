const expressAsyncHandler = require('express-async-handler');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

// @desc    Get cart
// @route   GET /api/cart
// @access  Private
const getCart = expressAsyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id }).populate(
    'items.product',
    'name images price discountPrice stock isActive'
  );

  if (!cart) {
    return res.status(200).json({ success: true, cart: { items: [], subtotal: 0 } });
  }

  res.status(200).json({ success: true, cart });
});

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = expressAsyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error('Product not found');
  }
  if (product.stock < quantity) {
    res.status(400);
    throw new Error(`Only ${product.stock} units available`);
  }

  let cart = await Cart.findOne({ user: req.user.id });
  const price = product.discountPrice > 0 ? product.discountPrice : product.price;

  if (cart) {
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId && !item.savedForLater
    );

    if (existingItem) {
      existingItem.quantity += quantity;
      if (existingItem.quantity > product.stock) existingItem.quantity = product.stock;
    } else {
      cart.items.push({ product: productId, quantity, price });
    }
    await cart.save();
  } else {
    cart = await Cart.create({
      user: req.user.id,
      items: [{ product: productId, quantity, price }],
    });
  }

  await cart.populate('items.product', 'name images price discountPrice stock');
  res.status(200).json({ success: true, cart });
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/:itemId
// @access  Private
const updateCartItem = expressAsyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  const item = cart.items.id(req.params.itemId);
  if (!item) {
    res.status(404);
    throw new Error('Item not found in cart');
  }

  if (quantity <= 0) {
    cart.items.pull(req.params.itemId);
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  await cart.populate('items.product', 'name images price discountPrice stock');
  res.status(200).json({ success: true, cart });
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:itemId
// @access  Private
const removeFromCart = expressAsyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }
  cart.items.pull(req.params.itemId);
  await cart.save();
  await cart.populate('items.product', 'name images price discountPrice stock');
  res.status(200).json({ success: true, cart });
});

// @desc    Save for later
// @route   PUT /api/cart/:itemId/save-for-later
// @access  Private
const saveForLater = expressAsyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }
  const item = cart.items.id(req.params.itemId);
  if (!item) {
    res.status(404);
    throw new Error('Item not found');
  }
  item.savedForLater = !item.savedForLater;
  await cart.save();
  res.status(200).json({ success: true, cart });
});

// @desc    Apply coupon
// @route   POST /api/cart/coupon
// @access  Private
const applyCoupon = expressAsyncHandler(async (req, res) => {
  const { code } = req.body;

  const coupon = await Coupon.findOne({
    code: code.toUpperCase(),
    isActive: true,
    startDate: { $lte: Date.now() },
    endDate: { $gte: Date.now() },
  });

  if (!coupon) {
    res.status(400);
    throw new Error('Invalid or expired coupon');
  }

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    res.status(400);
    throw new Error('Coupon usage limit reached');
  }

  const alreadyUsed = coupon.usedBy.includes(req.user.id);
  if (alreadyUsed) {
    res.status(400);
    throw new Error('You have already used this coupon');
  }

  const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  const subtotal = cart.subtotal;
  if (subtotal < coupon.minOrderAmount) {
    res.status(400);
    throw new Error(`Minimum order amount is ₹${coupon.minOrderAmount}`);
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = (subtotal * coupon.discountValue) / 100;
    if (coupon.maxDiscountAmount) discount = Math.min(discount, coupon.maxDiscountAmount);
  } else {
    discount = coupon.discountValue;
  }

  cart.couponApplied = coupon._id;
  cart.discountAmount = Math.round(discount);
  await cart.save();

  res.status(200).json({
    success: true,
    discount: cart.discountAmount,
    message: `Coupon applied! You save ₹${cart.discountAmount}`,
  });
});

// @desc    Remove coupon
// @route   DELETE /api/cart/coupon
// @access  Private
const removeCoupon = expressAsyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }
  cart.couponApplied = null;
  cart.discountAmount = 0;
  await cart.save();
  res.status(200).json({ success: true, message: 'Coupon removed' });
});

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = expressAsyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user.id }, { items: [], couponApplied: null, discountAmount: 0 });
  res.status(200).json({ success: true, message: 'Cart cleared' });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  saveForLater,
  applyCoupon,
  removeCoupon,
  clearCart,
};
