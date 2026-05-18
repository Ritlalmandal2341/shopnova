import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiArrowLeft, FiShoppingCart, FiKey, FiLock, FiCheckCircle } from 'react-icons/fi';
import { authService } from '../services';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP & New Password, 3: Success
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      toast.success('OTP sent to your email!');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.resetPassword(email, otp, newPassword);
      toast.success('Password reset successfully!');
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-950 p-6">
      <div className="w-full max-w-md animate-fade-in">
        <div className="card p-8 md:p-10">
          <Link to="/" className="flex items-center gap-2 mb-8 justify-center">
            <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center shadow-md">
              <FiShoppingCart className="text-white" />
            </div>
            <span className="font-heading text-xl font-bold text-secondary-900 dark:text-white">
              Shop<span className="text-primary-600">Nova</span>
            </span>
          </Link>

          {step === 1 && (
            <div className="animate-fade-in">
              <h1 className="text-2xl font-heading font-bold text-secondary-900 dark:text-white mb-2 text-center">Forgot Password?</h1>
              <p className="text-secondary-500 mb-8 text-center">
                Enter your email address to receive a 6-digit OTP code.
              </p>
              <form onSubmit={handleSendOtp} className="space-y-5">
                <div>
                  <label className="label" htmlFor="forgot-email">Email address</label>
                  <div className="relative">
                    <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400" />
                    <input
                      id="forgot-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input pl-10"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 justify-center">
                  {loading ? 'Sending...' : 'Send OTP'}
                </button>
              </form>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in">
              <h1 className="text-2xl font-heading font-bold text-secondary-900 dark:text-white mb-2 text-center">Enter OTP</h1>
              <p className="text-secondary-500 mb-8 text-center text-sm">
                We've sent a 6-digit code to <strong className="text-secondary-700 dark:text-secondary-300">{email}</strong>.
              </p>
              <form onSubmit={handleResetPassword} className="space-y-5">
                <div>
                  <label className="label" htmlFor="otp">6-Digit OTP</label>
                  <div className="relative">
                    <FiKey className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400" />
                    <input
                      id="otp"
                      type="text"
                      maxLength="6"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="input pl-10 text-center tracking-widest font-mono text-lg"
                      placeholder="• • • • • •"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="new-password">New Password</label>
                  <div className="relative">
                    <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400" />
                    <input
                      id="new-password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="input pl-10"
                      placeholder="Enter new password"
                      required
                      minLength={8}
                    />
                  </div>
                  <p className="text-xs text-secondary-500 mt-2">Must be at least 8 characters</p>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 justify-center">
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
                <div className="text-center mt-4">
                  <button type="button" onClick={handleSendOtp} disabled={loading} className="text-primary-600 text-sm hover:underline font-medium">
                    Resend OTP
                  </button>
                </div>
              </form>
            </div>
          )}

          {step === 3 && (
            <div className="text-center animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
                <FiCheckCircle className="text-green-500 text-2xl" />
              </div>
              <h1 className="text-2xl font-heading font-bold text-secondary-900 dark:text-white mb-2">Password Reset!</h1>
              <p className="text-secondary-500 mb-8">
                Your password has been changed successfully. You can now log in with your new password.
              </p>
              <Link to="/login" className="btn-primary w-full justify-center">
                Go to Sign In
              </Link>
            </div>
          )}

          {step !== 3 && (
            <div className="mt-8 pt-6 border-t border-secondary-200 dark:border-secondary-800 text-center">
              <Link to="/login" className="btn-ghost text-sm inline-flex items-center justify-center gap-2">
                <FiArrowLeft /> Back to Sign In
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
