const expressAsyncHandler = require('express-async-handler');
const User = require('../models/User');
const cloudinary = require('../config/cloudinary');

// @desc    Get all users (Admin)
// @route   GET /api/users
// @access  Admin
const getAllUsers = expressAsyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const total = await User.countDocuments();
  const users = await User.find().sort('-createdAt').skip(skip).limit(limit);

  res.status(200).json({
    success: true,
    total,
    page,
    pages: Math.ceil(total / limit),
    users,
  });
});

// @desc    Get user by ID (Admin)
// @route   GET /api/users/:id
// @access  Admin
const getUserById = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.status(200).json({ success: true, user });
});

// @desc    Update profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = expressAsyncHandler(async (req, res) => {
  const allowedFields = ['name', 'phone'];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user.id, updates, {
    new: true,
    runValidators: true,
  });
  res.status(200).json({ success: true, user });
});

// @desc    Upload avatar
// @route   PUT /api/users/avatar
// @access  Private
const uploadAvatar = expressAsyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please upload an image file');
  }

  const user = await User.findById(req.user.id);

  // Delete old avatar from Cloudinary
  if (user.avatar?.public_id) {
    await cloudinary.uploader.destroy(user.avatar.public_id);
  }

  user.avatar = {
    public_id: req.file.filename,
    url: req.file.path,
  };
  await user.save();
  res.status(200).json({ success: true, user });
});

// @desc    Manage addresses
// @route   POST /api/users/addresses
// @access  Private
const addAddress = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (req.body.isDefault) {
    user.addresses.forEach((addr) => (addr.isDefault = false));
  }

  user.addresses.push(req.body);
  await user.save();
  res.status(201).json({ success: true, addresses: user.addresses });
});

// @desc    Update address
// @route   PUT /api/users/addresses/:addressId
// @access  Private
const updateAddress = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  const addr = user.addresses.id(req.params.addressId);

  if (!addr) {
    res.status(404);
    throw new Error('Address not found');
  }

  if (req.body.isDefault) {
    user.addresses.forEach((a) => (a.isDefault = false));
  }

  Object.assign(addr, req.body);
  await user.save();
  res.status(200).json({ success: true, addresses: user.addresses });
});

// @desc    Delete address
// @route   DELETE /api/users/addresses/:addressId
// @access  Private
const deleteAddress = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  user.addresses = user.addresses.filter(
    (a) => a._id.toString() !== req.params.addressId
  );
  await user.save();
  res.status(200).json({ success: true, addresses: user.addresses });
});

// @desc    Add/Remove from wishlist
// @route   POST /api/users/wishlist/:productId
// @access  Private
const toggleWishlist = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  const productId = req.params.productId;
  const idx = user.wishlist.indexOf(productId);

  if (idx === -1) {
    user.wishlist.push(productId);
  } else {
    user.wishlist.splice(idx, 1);
  }

  await user.save();
  await user.populate('wishlist', 'name images price discountPrice ratings');
  res.status(200).json({ success: true, wishlist: user.wishlist });
});

// @desc    Deactivate / activate user (Admin)
// @route   PUT /api/users/:id/toggle-active
// @access  Admin
const toggleUserActive = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  user.isActive = !user.isActive;
  await user.save();
  res.status(200).json({ success: true, isActive: user.isActive });
});

module.exports = {
  getAllUsers,
  getUserById,
  updateProfile,
  uploadAvatar,
  addAddress,
  updateAddress,
  deleteAddress,
  toggleWishlist,
  toggleUserActive,
};
