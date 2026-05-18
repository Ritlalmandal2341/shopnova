import { useEffect, useState } from 'react';
import { FiSearch, FiChevronDown } from 'react-icons/fi';
import { orderService } from '../../services';
import toast from 'react-hot-toast';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'return_requested', 'returned'];

const STATUS_STYLES = {
  pending:    'badge-warning',
  processing: 'badge-info',
  shipped:    'badge-primary',
  delivered:  'badge-success',
  cancelled:  'badge-error',
  return_requested: 'badge-warning',
  returned:   'badge-error',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const load = () => {
    setLoading(true);
    const params = { page, limit: 20 };
    if (statusFilter) params.status = statusFilter;
    orderService.getAllOrders(params).then((res) => {
      setOrders(res.data.orders);
      setPages(res.data.pages);
      setTotal(res.data.total);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page, statusFilter]);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await orderService.updateOrderStatus(orderId, { status });
      toast.success('Order status updated!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-heading font-bold text-secondary-900 dark:text-white">
          Orders <span className="text-secondary-400 text-lg font-normal">({total})</span>
        </h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="input text-sm py-2 pr-8 appearance-none"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </select>
            <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-secondary-400 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-secondary-50 dark:bg-secondary-800">
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Order</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Customer</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Items</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Total</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Payment</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Status</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100 dark:divide-secondary-700">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}><td colSpan={7} className="px-4 py-4"><div className="skeleton h-8 rounded" /></td></tr>
                ))
              ) : orders.map((order) => (
                <tr key={order._id} className="hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors">
                  <td className="px-4 py-4">
                    <p className="font-mono text-xs font-semibold text-secondary-700 dark:text-secondary-300">{order.orderNumber}</p>
                    <p className="text-xs text-secondary-400">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium text-secondary-900 dark:text-white">{order.user?.name}</p>
                    <p className="text-secondary-500 text-xs">{order.user?.email}</p>
                  </td>
                  <td className="px-4 py-4 text-secondary-600 dark:text-secondary-400">{order.items?.length}</td>
                  <td className="px-4 py-4 font-bold text-secondary-900 dark:text-white">
                    ₹{order.totalPrice?.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-4">
                    <span className={order.paymentStatus === 'paid' ? 'badge-success' : 'badge-warning'}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className={STATUS_STYLES[order.orderStatus] || 'badge-info'}>
                      {order.orderStatus?.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="relative">
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                        className="input text-xs py-1.5 pr-6 appearance-none"
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                      </select>
                      <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-secondary-400 pointer-events-none text-xs" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t border-secondary-100 dark:border-secondary-700">
            {[...Array(pages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all ${i + 1 === page ? 'bg-primary-600 text-white' : 'btn-secondary'}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
