import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FiShoppingCart, FiHeart, FiUser, FiSearch, FiMenu, FiX,
  FiSun, FiMoon, FiLogOut, FiPackage, FiSettings, FiChevronDown,
} from 'react-icons/fi';
import { logout } from '../../store/slices/authSlice';
import { toggleCart, selectCartItemCount } from '../../store/slices/cartSlice';
import { toggleTheme, selectTheme, toggleMobileMenu, closeMobileMenu, selectMobileMenuOpen } from '../../store/slices/uiSlice';
import { selectIsAuthenticated, selectUser, selectIsAdmin } from '../../store/slices/authSlice';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/products' },
  { label: 'Categories', to: '/categories' },
  { label: 'Deals', to: '/products?sort=-discountPrice' },
];

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef(null);

  const cartCount = useSelector(selectCartItemCount);
  const theme = useSelector(selectTheme);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const isAdmin = useSelector(selectIsAdmin);
  const mobileMenuOpen = useSelector(selectMobileMenuOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    dispatch(closeMobileMenu());
    setUserMenuOpen(false);
  }, [location.pathname, dispatch]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchOpen(false);
    }
  };

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/');
    setUserMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 dark:bg-secondary-900/95 backdrop-blur-md shadow-soft border-b border-secondary-100 dark:border-secondary-800'
          : 'bg-white dark:bg-secondary-900'
      }`}
    >
      <div className="container-app">
        <div className="flex items-center justify-between h-16 md:h-18">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group" id="nav-logo">
            <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center
                            group-hover:bg-primary-700 transition-colors shadow-md">
              <FiShoppingCart className="text-white text-lg" />
            </div>
            <span className="font-heading text-xl font-bold text-secondary-900 dark:text-white">
              Shop<span className="text-primary-600">Nova</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1" id="main-nav">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive(link.to)
                    ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400'
                    : 'text-secondary-600 hover:text-primary-600 hover:bg-secondary-50 dark:text-secondary-300 dark:hover:text-primary-400 dark:hover:bg-secondary-800'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin"
                className="px-4 py-2 rounded-xl text-sm font-medium text-accent-600 hover:bg-accent-50 transition-all"
              >
                Admin
              </Link>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1 md:gap-2">
            {/* Search */}
            <div className="relative" id="search-container">
              {searchOpen ? (
                <form onSubmit={handleSearch} className="flex items-center">
                  <input
                    autoFocus
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-48 md:w-64 px-4 py-2 text-sm rounded-xl border border-primary-300 
                               bg-white dark:bg-secondary-800 dark:border-secondary-600
                               focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="ml-1 p-2 rounded-xl text-secondary-500 hover:text-secondary-700 
                               hover:bg-secondary-100 dark:hover:bg-secondary-800"
                  >
                    <FiX className="text-lg" />
                  </button>
                </form>
              ) : (
                <button
                  id="search-btn"
                  onClick={() => setSearchOpen(true)}
                  className="p-2.5 rounded-xl text-secondary-600 hover:text-primary-600 
                             hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-800
                             transition-all"
                >
                  <FiSearch className="text-lg" />
                </button>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              id="theme-toggle"
              onClick={() => dispatch(toggleTheme())}
              className="p-2.5 rounded-xl text-secondary-600 hover:text-primary-600 
                         hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-800
                         transition-all"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <FiMoon className="text-lg" /> : <FiSun className="text-lg" />}
            </button>

            {/* Cart */}
            <button
              id="cart-btn"
              onClick={() => dispatch(toggleCart())}
              className="relative p-2.5 rounded-xl text-secondary-600 hover:text-primary-600 
                         hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-800
                         transition-all"
            >
              <FiShoppingCart className="text-lg" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center
                                 bg-primary-600 text-white text-[10px] font-bold rounded-full
                                 animate-scale-in">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>

            {/* Wishlist */}
            {isAuthenticated && (
              <Link
                to="/wishlist"
                id="wishlist-btn"
                className="p-2.5 rounded-xl text-secondary-600 hover:text-red-500 
                           hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-800
                           transition-all hidden md:flex"
              >
                <FiHeart className="text-lg" />
              </Link>
            )}

            {/* User Menu */}
            {isAuthenticated ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  id="user-menu-btn"
                  onClick={() => setUserMenuOpen((o) => !o)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-xl 
                             hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-all"
                >
                  {user?.avatar?.url ? (
                    <img src={user.avatar.url} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                      <span className="text-primary-600 font-bold text-sm">
                        {user?.name?.charAt(0)?.toUpperCase()}
                      </span>
                    </div>
                  )}
                  <FiChevronDown className={`text-sm text-secondary-500 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 card shadow-2xl z-50 animate-scale-in overflow-hidden">
                    <div className="px-4 py-3 border-b border-secondary-100 dark:border-secondary-700">
                      <p className="text-sm font-semibold text-secondary-900 dark:text-white truncate">{user?.name}</p>
                      <p className="text-xs text-secondary-500 truncate">{user?.email}</p>
                    </div>
                    <div className="py-1">
                      <Link to="/dashboard" id="dashboard-link" className="flex items-center gap-3 px-4 py-2.5 text-sm text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors">
                        <FiUser className="text-base" /> Profile
                      </Link>
                      <Link to="/orders" id="orders-link" className="flex items-center gap-3 px-4 py-2.5 text-sm text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors">
                        <FiPackage className="text-base" /> My Orders
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" id="admin-link" className="flex items-center gap-3 px-4 py-2.5 text-sm text-accent-600 hover:bg-accent-50 dark:hover:bg-secondary-700 transition-colors">
                          <FiSettings className="text-base" /> Admin Panel
                        </Link>
                      )}
                    </div>
                    <div className="border-t border-secondary-100 dark:border-secondary-700 py-1">
                      <button
                        id="logout-btn"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-error hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <FiLogOut className="text-base" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" id="login-btn" className="btn-ghost btn-sm hidden sm:flex">Sign In</Link>
                <Link to="/register" id="register-btn" className="btn-primary btn-sm">Sign Up</Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              id="mobile-menu-btn"
              className="md:hidden p-2.5 rounded-xl text-secondary-600 hover:bg-secondary-100 
                         dark:text-secondary-300 dark:hover:bg-secondary-800 transition-all"
              onClick={() => dispatch(toggleMobileMenu())}
            >
              {mobileMenuOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-secondary-100 dark:border-secondary-800 py-4 space-y-1 animate-slide-down">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`block px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive(link.to)
                    ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400'
                    : 'text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-800'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="pt-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="input flex-1"
                />
                <button type="submit" className="btn-primary px-4">
                  <FiSearch />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </header>
  );
}
