import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  FiGrid, FiPackage, FiShoppingBag, FiUsers, FiTag, FiSettings,
  FiMenu, FiX, FiShoppingCart, FiChevronRight,
} from 'react-icons/fi';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid, exact: true },
  { to: '/admin/products', label: 'Products', icon: FiPackage },
  { to: '/admin/orders', label: 'Orders', icon: FiShoppingBag },
  { to: '/admin/users', label: 'Users', icon: FiUsers },
  { to: '/admin/categories', label: 'Categories', icon: FiTag },
  { to: '/admin/coupons', label: 'Coupons', icon: FiSettings },
];

export default function AdminLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.to;
    return location.pathname.startsWith(item.to);
  };

  return (
    <div className="flex h-screen bg-secondary-50 dark:bg-secondary-950 overflow-hidden">
      {/* Sidebar */}
      <>
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}
        <aside
          className={`fixed md:static top-0 left-0 h-full w-64 bg-secondary-900 dark:bg-secondary-950 z-50 flex flex-col
                      transform transition-transform duration-300 ease-in-out
                      ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
        >
          {/* Logo */}
          <div className="flex items-center justify-between p-5 border-b border-secondary-800">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center">
                <FiShoppingCart className="text-white text-sm" />
              </div>
              <span className="font-heading font-bold text-white">
                Shop<span className="text-primary-400">Nova</span>
                <span className="ml-1 text-xs text-secondary-400 font-normal">Admin</span>
              </span>
            </Link>
            <button className="md:hidden text-secondary-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
              <FiX />
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                id={`admin-nav-${label.toLowerCase()}`}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group
                  ${isActive({ to, exact: to === '/admin' })
                    ? 'bg-primary-600 text-white shadow-md'
                    : 'text-secondary-400 hover:bg-secondary-800 hover:text-white'
                  }`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="text-base shrink-0" />
                {label}
                {isActive({ to, exact: to === '/admin' }) && (
                  <FiChevronRight className="ml-auto text-xs opacity-70" />
                )}
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-secondary-800">
            <Link to="/" className="flex items-center gap-2 text-secondary-500 hover:text-white text-sm transition-colors">
              <FiShoppingCart className="text-base" />
              Back to Store
            </Link>
          </div>
        </aside>
      </>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white dark:bg-secondary-900 border-b border-secondary-100 dark:border-secondary-800 px-6 py-4 flex items-center gap-4">
          <button className="md:hidden text-secondary-600 dark:text-secondary-400" onClick={() => setSidebarOpen(true)}>
            <FiMenu className="text-xl" />
          </button>
          <div className="flex-1" />
          <div className="text-sm text-secondary-500">
            {navItems.find((n) => isActive({ to: n.to, exact: n.to === '/admin' }))?.label || 'Admin Panel'}
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
