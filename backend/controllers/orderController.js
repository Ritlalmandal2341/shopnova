const expressAsyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Payment = require('../models/Payment');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Shipping calc helper
const calcShipping = (subtotal) => {
  if (subtotal >= 500) return 0; // Free above ₹500
  return 49;
};

// Tax calc (18% GST)
const calcTax = (subtotal) => Math.round(subtotal * 0.18);

// @desc    Create order
// @route   POST /api/orders
// @access  Private
const createOrder = expressAsyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod, notes } = req.body;

  const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
  if (!cart || cart.items.filter((i) => !i.savedForLater).length === 0) {
    res.status(400);
    throw new Error('Cart is empty');
  }

  const activeItems = cart.items.filter((i) => !i.savedForLater);

  // Validate stock
  for (const item of activeItems) {
    if (!item.product.isActive) throw new Error(`${item.product.name} is no longer available`);
    if (item.product.stock < item.quantity) {
      throw new Error(`Insufficient stock for ${item.product.name}`);
    }
  }

  const orderItems = activeItems.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    image: item.product.images[0]?.url || '',
    price: item.price,
    quantity: item.quantity,
  }));

  const itemsPrice = activeItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingPrice = calcShipping(itemsPrice - cart.discountAmount);
  const discountAmount = cart.discountAmount || 0;
  const taxPrice = calcTax(itemsPrice - discountAmount);
  const totalPrice = itemsPrice - discountAmount + shippingPrice + taxPrice;

  const order = await Order.create({
    user: req.user.id,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    taxPrice,
    discountAmount,
    totalPrice,
    coupon: cart.couponApplied,
    notes,
    statusHistory: [{ status: 'pending', note: 'Order placed' }],
    estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days
  });

  // Reduce stock
  for (const item of activeItems) {
    await Product.findByIdAndUpdate(item.product._id, {
      $inc: { stock: -item.quantity, sold: item.quantity },
    });
  }

  // Mark coupon as used
  if (cart.couponApplied) {
    await Coupon.findByIdAndUpdate(cart.couponApplied, {
      $inc: { usedCount: 1 },
      $push: { usedBy: req.user.id },
    });
  }

  // Clear active cart items
  cart.items = cart.items.filter((i) => i.savedForLater);
  cart.couponApplied = null;
  cart.discountAmount = 0;
  await cart.save();

  res.status(201).json({ success: true, order });
});

// @desc    Get my orders
// @route   GET /api/orders/my
// @access  Private
const getMyOrders = expressAsyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const total = await Order.countDocuments({ user: req.user.id });
  const orders = await Order.find({ user: req.user.id })
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  res.status(200).json({ success: true, total, page, pages: Math.ceil(total / limit), orders });
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrder = expressAsyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Allow owner or admin
  if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }

  res.status(200).json({ success: true, order });
});

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = expressAsyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (order.user.toString() !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized');
  }
  if (!['pending', 'processing'].includes(order.orderStatus)) {
    res.status(400);
    throw new Error('Order cannot be cancelled at this stage');
  }

  order.orderStatus = 'cancelled';
  order.cancelReason = req.body.reason || 'Cancelled by user';
  order.statusHistory.push({ status: 'cancelled', note: order.cancelReason });

  // Restore stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity, sold: -item.quantity },
    });
  }

  await order.save();
  res.status(200).json({ success: true, order });
});

// @desc    Request return
// @route   PUT /api/orders/:id/return
// @access  Private
const requestReturn = expressAsyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (order.orderStatus !== 'delivered') {
    res.status(400);
    throw new Error('Only delivered orders can be returned');
  }

  order.orderStatus = 'return_requested';
  order.returnReason = req.body.reason;
  order.statusHistory.push({ status: 'return_requested', note: req.body.reason });
  await order.save();

  res.status(200).json({ success: true, order });
});

// === ADMIN ===

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Admin
const getAllOrders = expressAsyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status) filter.orderStatus = req.query.status;

  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  res.status(200).json({ success: true, total, page, pages: Math.ceil(total / limit), orders });
});

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
// @access  Admin
const updateOrderStatus = expressAsyncHandler(async (req, res) => {
  const { status, note, trackingNumber } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.orderStatus = status;
  order.statusHistory.push({ status, note });

  if (status === 'delivered') {
    order.deliveredAt = Date.now();
    order.paymentStatus = order.paymentMethod === 'cod' ? 'paid' : order.paymentStatus;
  }
  if (trackingNumber) order.trackingNumber = trackingNumber;

  await order.save();
  res.status(200).json({ success: true, order });
});

// @desc    Create Stripe payment intent
// @route   POST /api/orders/stripe/create-intent
// @access  Private
const createStripeIntent = expressAsyncHandler(async (req, res) => {
  const { amount } = req.body;

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // paise
    currency: 'inr',
    metadata: { userId: req.user.id },
  });

  res.status(200).json({ success: true, clientSecret: paymentIntent.client_secret });
});

// @desc    Confirm payment
// @route   POST /api/orders/:id/pay
// @access  Private
const confirmPayment = expressAsyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.paymentStatus = 'paid';
  order.paymentResult = req.body.paymentResult;
  order.orderStatus = 'processing';
  order.statusHistory.push({ status: 'processing', note: 'Payment confirmed' });

  await order.save();

  await Payment.create({
    order: order._id,
    user: req.user.id,
    amount: order.totalPrice,
    paymentMethod: order.paymentMethod,
    status: 'succeeded',
    transactionId: req.body.paymentResult?.id,
    gatewayResponse: req.body.paymentResult,
  });

  res.status(200).json({ success: true, order });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrder,
  cancelOrder,
  requestReturn,
  getAllOrders,
  updateOrderStatus,
  createStripeIntent,
  confirmPayment,
};
