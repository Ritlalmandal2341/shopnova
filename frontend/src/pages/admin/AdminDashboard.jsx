import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiUsers, FiPackage, FiDollarSign, FiShoppingBag,
  FiTrendingUp, FiArrowUpRight, FiArrowDownRight,
} from 'react-icons/fi';
import { adminService } from '../../services';

const STATUS_BADGE = {
  pending:    'badge-warning',
  processing: 'badge-info',
  shipped:    'badge-primary',
  delivered:  'badge-success',
  cancelled:  'badge-error',
};

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getAnalytics()
      .then((res) => { setAnalytics(res.data.analytics); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Total Revenue', value: `₹${(analytics?.totalRevenue || 0).toLocaleString('en-IN')}`, icon: FiDollarSign, trend: '+12%', up: true, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
    { label: 'Total Orders', value: analytics?.totalOrders || 0, icon: FiShoppingBag, trend: '+8%', up: true, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Total Products', value: analytics?.totalProducts || 0, icon: FiPackage, trend: '+5%', up: true, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Total Users', value: analytics?.totalUsers || 0, icon: FiUsers, trend: '+15%', up: true, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20' },
  ];

  const orderStatusData = analytics?.orderStats || [];
  const topProducts = analytics?.topProducts || [];
  const recentOrders = analytics?.recentOrders || [];

  return (
    <div className="p-6 space-y-8">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-secondary-900 dark:text-white">Admin Dashboard</h1>
          <p className="text-secondary-500 text-sm mt-1">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="text-right text-sm text-secondary-500">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, trend, up, color, bg }) => (
          <div key={label} className="card p-5 hover:shadow-hover transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon className={`${color} text-xl`} />
              </div>
              <div className={`flex items-center gap-1 text-xs font-semibold ${up ? 'text-green-600' : 'text-red-500'}`}>
                {up ? <FiArrowUpRight /> : <FiArrowDownRight />}
                {trend}
              </div>
            </div>
            <p className="text-2xl font-bold text-secondary-900 dark:text-white">{value}</p>
            <p className="text-secondary-500 text-sm mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Order Status Breakdown */}
        <div className="card p-5">
          <h3 className="font-bold text-secondary-900 dark:text-white mb-4">Order Status</h3>
          <div className="space-y-3">
            {orderStatusData.map(({ _id, count }) => (
              <div key={_id} className="flex items-center justify-between">
                <span className={STATUS_BADGE[_id] || 'badge-info'}>{_id}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-secondary-100 dark:bg-secondary-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-600 rounded-full"
                      style={{ width: `${Math.min((count / (analytics?.totalOrders || 1)) * 100, 100)}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-secondary-900 dark:text-white w-6 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="card p-5 md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-secondary-900 dark:text-white">Top Selling Products</h3>
            <FiTrendingUp className="text-primary-600" />
          </div>
          <div className="space-y-3">
            {topProducts.map((product, i) => (
              <div key={product._id} className="flex items-center gap-3">
                <span className="w-6 text-center text-sm font-bold text-secondary-400">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-secondary-900 dark:text-white truncate">{product.name}</p>
                  <p className="text-xs text-secondary-500">{product.sold} units sold</p>
                </div>
                <p className="text-sm font-bold text-primary-600">₹{product.revenue?.toLocaleString('en-IN')}</p>
              </div>
            ))}
            {topProducts.length === 0 && (
              <p className="text-secondary-500 text-sm text-center py-4">No data yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-secondary-100 dark:border-secondary-700">
          <h3 className="font-bold text-secondary-900 dark:text-white">Recent Orders</h3>
          <Link to="/admin/orders" className="btn-outline btn-sm">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-secondary-50 dark:bg-secondary-800">
                <th className="text-left px-5 py-3 text-secondary-500 font-semibold">Order #</th>
                <th className="text-left px-5 py-3 text-secondary-500 font-semibold">Customer</th>
                <th className="text-left px-5 py-3 text-secondary-500 font-semibold">Amount</th>
                <th className="text-left px-5 py-3 text-secondary-500 font-semibold">Status</th>
                <th className="text-left px-5 py-3 text-secondary-500 font-semibold">Date</th>
                <th className="text-left px-5 py-3 text-secondary-500 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100 dark:divide-secondary-700">
              {recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors">
                  <td className="px-5 py-4 font-mono text-xs text-secondary-700 dark:text-secondary-300">{order.orderNumber}</td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-secondary-900 dark:text-white">{order.user?.name}</p>
                    <p className="text-secondary-500 text-xs">{order.user?.email}</p>
                  </td>
                  <td className="px-5 py-4 font-bold text-secondary-900 dark:text-white">
                    ₹{order.totalPrice?.toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-4">
                    <span className={STATUS_BADGE[order.orderStatus] || 'badge-info'}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-secondary-500 text-xs">
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-5 py-4">
                    <Link to={`/admin/orders/${order._id}`} className="btn-secondary btn-sm">
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr><td colSpan={6} className="text-center py-8 text-secondary-500">No orders yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
