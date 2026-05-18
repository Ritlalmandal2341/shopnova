import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiShoppingCart, FiCheck } from 'react-icons/fi';
import { register as registerAction, clearError, selectAuth } from '../store/slices/authSlice';
import { fetchCart } from '../store/slices/cartSlice';
import toast from 'react-hot-toast';

const passwordRules = [
  { regex: /.{8,}/, label: 'At least 8 characters' },
  { regex: /[A-Z]/, label: 'One uppercase letter' },
  { regex: /[a-z]/, label: 'One lowercase letter' },
  { regex: /\d/, label: 'One number' },
];

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(selectAuth);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('');

  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    dispatch(clearError());
    try {
      await dispatch(registerAction({ name: data.name, email: data.email, password: data.password })).unwrap();
      await dispatch(fetchCart());
      toast.success('Account created! Welcome to ShopNova 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err || 'Registration failed');
    }
  };

  const passwordValue = watch('password', '');

  return (
    <div className="min-h-screen flex">
      {/* Left — Illustration */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-secondary-900 via-primary-900 to-purple-900 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 w-72 h-72 bg-primary-400 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-accent-400 rounded-full blur-3xl" />
        </div>
        <div className="relative text-white text-center max-w-sm">
          <div className="text-8xl mb-6">✨</div>
          <h2 className="font-heading text-3xl font-bold mb-4">Join 50,000+ Happy Shoppers</h2>
          <p className="text-white/80 leading-relaxed mb-8">
            Create your free account and get exclusive access to deals, personalized recommendations, and faster checkout.
          </p>
          <div className="space-y-3">
            {['Free shipping on orders above ₹500', 'Exclusive member-only deals', '30-day easy returns', '24/7 customer support'].map((b) => (
              <div key={b} className="flex items-center gap-3 text-left">
                <div className="w-5 h-5 rounded-full bg-green-400 flex items-center justify-center shrink-0">
                  <FiCheck className="text-white text-xs" />
                </div>
                <p className="text-white/80 text-sm">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white dark:bg-secondary-900">
        <div className="w-full max-w-md animate-fade-in">
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center shadow-md">
              <FiShoppingCart className="text-white" />
            </div>
            <span className="font-heading text-xl font-bold text-secondary-900 dark:text-white">
              Shop<span className="text-primary-600">Nova</span>
            </span>
          </Link>

          <h1 className="text-3xl font-heading font-bold text-secondary-900 dark:text-white mb-2">
            Create your account
          </h1>
          <p className="text-secondary-500 mb-8">Join ShopNova and start shopping smarter</p>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6 text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Name */}
            <div>
              <label className="label" htmlFor="reg-name">Full Name</label>
              <div className="relative">
                <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400" />
                <input
                  id="reg-name"
                  type="text"
                  {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Name too short' } })}
                  className={`input pl-10 ${errors.name ? 'input-error' : ''}`}
                  placeholder="John Doe"
                  autoComplete="name"
                />
              </div>
              {errors.name && <p className="form-error">⚠ {errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="label" htmlFor="reg-email">Email address</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400" />
                <input
                  id="reg-email"
                  type="email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email address' },
                  })}
                  className={`input pl-10 ${errors.email ? 'input-error' : ''}`}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="form-error">⚠ {errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="label" htmlFor="reg-password">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 8, message: 'Min 8 characters' },
                    pattern: {
                      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                      message: 'Must include uppercase, lowercase and number',
                    },
                  })}
                  className={`input pl-10 pr-10 ${errors.password ? 'input-error' : ''}`}
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {/* Password Strength Indicators */}
              {passwordValue.length > 0 && (
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {passwordRules.map(({ regex, label }) => (
                    <div key={label} className="flex items-center gap-1.5">
                      <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${regex.test(passwordValue) ? 'bg-green-500' : 'bg-secondary-200 dark:bg-secondary-700'}`}>
                        {regex.test(passwordValue) && <FiCheck className="text-white text-[8px]" />}
                      </div>
                      <span className={`text-[11px] ${regex.test(passwordValue) ? 'text-green-600' : 'text-secondary-400'}`}>{label}</span>
                    </div>
                  ))}
                </div>
              )}
              {errors.password && <p className="form-error">⚠ {errors.password.message}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="label" htmlFor="reg-confirm">Confirm Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400" />
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (val) => val === passwordValue || 'Passwords do not match',
                  })}
                  className={`input pl-10 ${errors.confirmPassword ? 'input-error' : ''}`}
                  placeholder="Repeat your password"
                />
              </div>
              {errors.confirmPassword && <p className="form-error">⚠ {errors.confirmPassword.message}</p>}
            </div>

            {/* Terms */}
            <p className="text-xs text-secondary-500">
              By creating an account, you agree to our{' '}
              <Link to="/terms" className="text-primary-600 hover:underline">Terms of Service</Link> and{' '}
              <Link to="/privacy" className="text-primary-600 hover:underline">Privacy Policy</Link>.
            </p>

            <button
              id="register-submit-btn"
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 text-base"
            >
              {loading ? 'Creating account...' : <>Create Free Account <FiArrowRight /></>}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-secondary-600 dark:text-secondary-400">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
