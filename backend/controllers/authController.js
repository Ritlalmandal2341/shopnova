const expressAsyncHandler = require('express-async-handler');
const crypto = require('crypto');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const sendTokenResponse = require('../utils/sendTokenResponse');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = expressAsyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(400);
    throw new Error('Email already in use');
  }

  const user = await User.create({ name, email, password });

  // Send email verification
  const token = user.getEmailVerificationToken();
  await user.save({ validateBeforeSave: false });

  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;
  try {
    await sendEmail({
      email: user.email,
      subject: 'ShopNova — Verify your email',
      html: `
        <div style="font-family:sans-serif;max-width:500px;margin:auto;padding:32px;background:#f9fafb;border-radius:12px">
          <h2 style="color:#2563EB">Welcome to ShopNova! 🛒</h2>
          <p>Hi ${user.name}, verify your email to activate your account.</p>
          <a href="${verifyUrl}" style="display:inline-block;margin-top:16px;padding:12px 24px;background:#2563EB;color:#fff;border-radius:8px;text-decoration:none">Verify Email</a>
          <p style="margin-top:24px;color:#6b7280;font-size:12px">This link expires in 24 hours.</p>
        </div>
      `,
    });
  } catch (err) {
    user.emailVerificationToken = undefined;
    user.emailVerificationExpire = undefined;
    await user.save({ validateBeforeSave: false });
  }

  sendTokenResponse(user, 201, res);
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = expressAsyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid credentials');
  }

  if (!user.isActive) {
    res.status(401);
    throw new Error('Account has been deactivated. Contact support.');
  }

  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res);
});

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Private
const logout = expressAsyncHandler(async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

// @desc    Get logged-in user
// @route   GET /api/auth/me
// @access  Private
const getMe = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate('wishlist', 'name images price discountPrice');
  res.status(200).json({ success: true, user });
});

// @desc    Verify email
// @route   GET /api/auth/verify-email/:token
// @access  Public
const verifyEmail = expressAsyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpire: { $gt: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error('Invalid or expired verification token');
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpire = undefined;
  await user.save();

  res.status(200).json({ success: true, message: 'Email verified successfully' });
});

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = expressAsyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    res.status(404);
    throw new Error('No user found with that email');
  }

  const otp = user.getResetPasswordOtp();
  await user.save({ validateBeforeSave: false });

  try {
    await sendEmail({
      email: user.email,
      subject: 'ShopNova — Password Reset OTP',
      html: `
        <div style="font-family:sans-serif;max-width:500px;margin:auto;padding:32px;background:#f9fafb;border-radius:12px;text-align:center;">
          <h2 style="color:#2563EB">Your Password Reset Code</h2>
          <p>Use the following 6-digit OTP to reset your password. This OTP is valid for 10 minutes.</p>
          <div style="margin:24px 0;padding:16px;background:#e5e7eb;border-radius:8px;font-size:24px;font-weight:bold;letter-spacing:4px;color:#111827;">
            ${otp}
          </div>
          <p style="color:#6b7280;font-size:12px;">If you didn't request a password reset, you can safely ignore this email.</p>
        </div>
      `,
    });
    res.status(200).json({ success: true, message: 'OTP sent to email' });
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    res.status(500);
    throw new Error('Email could not be sent');
  }
});

// @desc    Reset password with OTP
// @route   PUT /api/auth/reset-password
// @access  Public
const resetPassword = expressAsyncHandler(async (req, res) => {
  const { email, otp, password } = req.body;
  
  if (!email || !otp || !password) {
    res.status(400);
    throw new Error('Please provide email, otp, and new password');
  }

  const hashedOtp = crypto.createHash('sha256').update(otp.toString()).digest('hex');
  const user = await User.findOne({
    email: email,
    resetPasswordToken: hashedOtp,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error('Invalid or expired OTP');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenResponse(user, 200, res);
});

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('+password');
  const { currentPassword, newPassword } = req.body;

  if (!(await user.matchPassword(currentPassword))) {
    res.status(400);
    throw new Error('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();
  sendTokenResponse(user, 200, res);
});

module.exports = { register, login, logout, getMe, verifyEmail, forgotPassword, resetPassword, changePassword };
