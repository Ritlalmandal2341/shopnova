const expressAsyncHandler = require('express-async-handler');
const Coupon = require('../models/Coupon');

// @desc    Get all coupons (Admin)
// @route   GET /api/coupons
// @access  Admin
const getCoupons = expressAsyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort('-createdAt');
  res.status(200).json({ success: true, coupons });
});

// @desc    Create coupon (Admin)
// @route   POST /api/coupons
// @access  Admin
const createCoupon = expressAsyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, coupon });
});

// @desc    Update coupon (Admin)
// @route   PUT /api/coupons/:id
// @access  Admin
const updateCoupon = expressAsyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found');
  }
  res.status(200).json({ success: true, coupon });
});

// @desc    Delete coupon (Admin)
// @route   DELETE /api/coupons/:id
// @access  Admin
const deleteCoupon = expressAsyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id);
  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found');
  }
  await coupon.deleteOne();
  res.status(200).json({ success: true, message: 'Coupon deleted' });
});

module.exports = { getCoupons, createCoupon, updateCoupon, deleteCoupon };
