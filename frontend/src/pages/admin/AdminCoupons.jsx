import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiTag, FiX, FiCheck, FiPercent, FiCalendar, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import { couponService } from '../../services';
import toast from 'react-hot-toast';

const DISCOUNT_TYPES = [
  { value: 'percentage', label: 'Percentage (%)' },
  { value: 'fixed', label: 'Fixed Amount (₹)' },
];

const emptyForm = {
  code: '',
  discountType: 'percentage',
  discountValue: '',
  minOrderAmount: '',
  maxDiscountAmount: '',
  usageLimit: '',
  expiresAt: '',
  isActive: true,
};

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function isExpired(d) {
  return d && new Date(d) < new Date();
}

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const load = () => {
    setLoading(true);
    couponService
      .getCoupons()
      .then((res) => {
        setCoupons(res.data.coupons || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const openEdit = (coupon) => {
    setEditing(coupon);
    setFormData({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount || '',
      maxDiscountAmount: coupon.maxDiscountAmount || '',
      usageLimit: coupon.usageLimit || '',
      expiresAt: coupon.expiresAt ? new Date(coupon.expiresAt).toISOString().split('T')[0] : '',
      isActive: coupon.isActive,
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.code.trim()) { toast.error('Coupon code is required'); return; }
    if (!formData.discountValue) { toast.error('Discount value is required'); return; }

    setSaving(true);
    const payload = {
      ...formData,
      code: formData.code.toUpperCase().trim(),
      discountValue: Number(formData.discountValue),
      minOrderAmount: formData.minOrderAmount ? Number(formData.minOrderAmount) : 0,
      maxDiscountAmount: formData.maxDiscountAmount ? Number(formData.maxDiscountAmount) : null,
      usageLimit: formData.usageLimit ? Number(formData.usageLimit) : null,
    };

    try {
      if (editing) {
        await couponService.updateCoupon(editing._id, payload);
        toast.success('Coupon updated!');
      } else {
        await couponService.createCoupon(payload);
        toast.success('Coupon created!');
      }
      setShowForm(false);
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save coupon');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, code) => {
    if (!confirm(`Delete coupon "${code}"?`)) return;
    try {
      await couponService.deleteCoupon(id);
      toast.success('Coupon deleted!');
      setCoupons((c) => c.filter((x) => x._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const handleToggleActive = async (coupon) => {
    try {
      await couponService.updateCoupon(coupon._id, { isActive: !coupon.isActive });
      setCoupons((c) =>
        c.map((x) => (x._id === coupon._id ? { ...x, isActive: !x.isActive } : x))
      );
      toast.success(`Coupon ${coupon.isActive ? 'deactivated' : 'activated'}!`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const code = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    setFormData((d) => ({ ...d, code }));
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-secondary-900 dark:text-white">Coupons</h1>
          <p className="text-secondary-500 text-sm mt-1">{coupons.length} coupons total</p>
        </div>
        <button onClick={openCreate} className="btn-primary" id="add-coupon-btn">
          <FiPlus /> Create Coupon
        </button>
      </div>

      {/* Stats Row */}
      {coupons.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Coupons', value: coupons.length, color: 'text-primary-600' },
            { label: 'Active', value: coupons.filter((c) => c.isActive && !isExpired(c.expiresAt)).length, color: 'text-green-600' },
            { label: 'Expired / Inactive', value: coupons.filter((c) => !c.isActive || isExpired(c.expiresAt)).length, color: 'text-red-500' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card p-4 text-center">
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
              <p className="text-secondary-500 text-sm">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="card overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="px-5 py-4 border-b border-secondary-100 dark:border-secondary-700">
              <div className="skeleton h-8 rounded" />
            </div>
          ))}
        </div>
      ) : coupons.length === 0 ? (
        <div className="card p-16 text-center">
          <FiPercent className="text-5xl text-secondary-300 mx-auto mb-4" />
          <p className="text-xl font-semibold text-secondary-700 dark:text-secondary-300">No coupons yet</p>
          <p className="text-secondary-500 text-sm mt-1">Create discount coupons for your customers</p>
          <button onClick={openCreate} className="btn-primary mt-6">
            <FiPlus /> Create First Coupon
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-secondary-50 dark:bg-secondary-800">
                  <th className="text-left px-5 py-3 text-secondary-500 font-semibold">Code</th>
                  <th className="text-left px-5 py-3 text-secondary-500 font-semibold">Discount</th>
                  <th className="text-left px-5 py-3 text-secondary-500 font-semibold">Min Order</th>
                  <th className="text-left px-5 py-3 text-secondary-500 font-semibold">Usage</th>
                  <th className="text-left px-5 py-3 text-secondary-500 font-semibold">Expires</th>
                  <th className="text-left px-5 py-3 text-secondary-500 font-semibold">Status</th>
                  <th className="text-left px-5 py-3 text-secondary-500 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100 dark:divide-secondary-700">
                {coupons.map((coupon) => {
                  const expired = isExpired(coupon.expiresAt);
                  return (
                    <tr key={coupon._id} className="hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors">
                      {/* Code */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <code className="font-mono font-bold text-primary-600 bg-primary-50 dark:bg-primary-900/20 px-2.5 py-1 rounded-xl text-sm tracking-wider">
                            {coupon.code}
                          </code>
                        </div>
                      </td>

                      {/* Discount */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <span className="text-2xl font-black text-secondary-900 dark:text-white">
                            {coupon.discountValue}
                          </span>
                          <span className="text-secondary-500 font-semibold">
                            {coupon.discountType === 'percentage' ? '%' : '₹'}
                          </span>
                        </div>
                        {coupon.maxDiscountAmount && coupon.discountType === 'percentage' && (
                          <p className="text-xs text-secondary-400">Max ₹{coupon.maxDiscountAmount} off</p>
                        )}
                      </td>

                      {/* Min Order */}
                      <td className="px-5 py-4 text-secondary-600 dark:text-secondary-400">
                        {coupon.minOrderAmount ? `₹${coupon.minOrderAmount}` : '—'}
                      </td>

                      {/* Usage */}
                      <td className="px-5 py-4">
                        <span className="text-secondary-700 dark:text-secondary-300 font-medium">
                          {coupon.usedCount || 0}
                        </span>
                        {coupon.usageLimit && (
                          <span className="text-secondary-400"> / {coupon.usageLimit}</span>
                        )}
                        {!coupon.usageLimit && <span className="text-secondary-400"> / ∞</span>}
                      </td>

                      {/* Expiry */}
                      <td className="px-5 py-4">
                        <div className={`flex items-center gap-1.5 ${expired ? 'text-red-500' : 'text-secondary-600 dark:text-secondary-400'}`}>
                          <FiCalendar className="text-xs" />
                          <span className="text-xs">{formatDate(coupon.expiresAt)}</span>
                        </div>
                        {expired && (
                          <span className="text-[10px] text-red-500 font-semibold">EXPIRED</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <button
                          onClick={() => handleToggleActive(coupon)}
                          className={`flex items-center gap-1.5 text-sm font-semibold transition-colors ${
                            coupon.isActive && !expired
                              ? 'text-green-600 hover:text-green-700'
                              : 'text-secondary-400 hover:text-secondary-600'
                          }`}
                        >
                          {coupon.isActive && !expired ? (
                            <><FiToggleRight className="text-xl" /> Active</>
                          ) : (
                            <><FiToggleLeft className="text-xl" /> Inactive</>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEdit(coupon)}
                            className="btn-secondary btn-sm"
                            id={`edit-coupon-${coupon._id}`}
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            onClick={() => handleDelete(coupon._id, coupon.code)}
                            className="btn-danger btn-sm"
                            id={`delete-coupon-${coupon._id}`}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowForm(false)}
          />
          <div className="relative card w-full max-w-lg p-6 animate-scale-in z-10 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-secondary-900 dark:text-white">
                {editing ? 'Edit Coupon' : 'Create New Coupon'}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="p-2 rounded-xl text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 dark:hover:bg-secondary-700"
              >
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Code */}
              <div>
                <label className="label" htmlFor="coupon-code">Coupon Code *</label>
                <div className="flex gap-2">
                  <input
                    id="coupon-code"
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData((d) => ({ ...d, code: e.target.value.toUpperCase() }))}
                    className="input font-mono tracking-widest uppercase"
                    placeholder="e.g. NOVA40"
                    required
                  />
                  <button
                    type="button"
                    onClick={generateCode}
                    className="btn-secondary shrink-0 text-xs px-3"
                    title="Auto-generate code"
                  >
                    Auto
                  </button>
                </div>
              </div>

              {/* Discount Type & Value */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="discount-type">Discount Type *</label>
                  <select
                    id="discount-type"
                    value={formData.discountType}
                    onChange={(e) => setFormData((d) => ({ ...d, discountType: e.target.value }))}
                    className="input"
                  >
                    {DISCOUNT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="discount-value">
                    Value {formData.discountType === 'percentage' ? '(%)' : '(₹)'} *
                  </label>
                  <input
                    id="discount-value"
                    type="number"
                    value={formData.discountValue}
                    onChange={(e) => setFormData((d) => ({ ...d, discountValue: e.target.value }))}
                    className="input"
                    placeholder={formData.discountType === 'percentage' ? '10' : '100'}
                    min="1"
                    max={formData.discountType === 'percentage' ? '100' : undefined}
                    required
                  />
                </div>
              </div>

              {/* Min Order & Max Discount */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="min-order">Min Order Amount (₹)</label>
                  <input
                    id="min-order"
                    type="number"
                    value={formData.minOrderAmount}
                    onChange={(e) => setFormData((d) => ({ ...d, minOrderAmount: e.target.value }))}
                    className="input"
                    placeholder="0 = no minimum"
                    min="0"
                  />
                </div>
                {formData.discountType === 'percentage' && (
                  <div>
                    <label className="label" htmlFor="max-discount">Max Discount (₹)</label>
                    <input
                      id="max-discount"
                      type="number"
                      value={formData.maxDiscountAmount}
                      onChange={(e) => setFormData((d) => ({ ...d, maxDiscountAmount: e.target.value }))}
                      className="input"
                      placeholder="Leave empty = no cap"
                      min="0"
                    />
                  </div>
                )}
              </div>

              {/* Usage Limit & Expiry */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="usage-limit">Usage Limit</label>
                  <input
                    id="usage-limit"
                    type="number"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData((d) => ({ ...d, usageLimit: e.target.value }))}
                    className="input"
                    placeholder="Leave empty = unlimited"
                    min="1"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="expires-at">Expiry Date</label>
                  <input
                    id="expires-at"
                    type="date"
                    value={formData.expiresAt}
                    onChange={(e) => setFormData((d) => ({ ...d, expiresAt: e.target.value }))}
                    className="input"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-3 p-4 bg-secondary-50 dark:bg-secondary-800 rounded-xl">
                <input
                  type="checkbox"
                  id="coupon-active"
                  checked={formData.isActive}
                  onChange={(e) => setFormData((d) => ({ ...d, isActive: e.target.checked }))}
                  className="w-4 h-4 text-primary-600 rounded"
                />
                <label htmlFor="coupon-active" className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">
                  Active — customers can use this coupon
                </label>
              </div>

              {/* Preview */}
              {formData.code && formData.discountValue && (
                <div className="p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-200 dark:border-primary-700">
                  <p className="text-xs text-primary-600 font-semibold mb-1">PREVIEW</p>
                  <p className="text-sm text-primary-700 dark:text-primary-300">
                    Code <strong>{formData.code || '—'}</strong> gives{' '}
                    <strong>
                      {formData.discountValue}{formData.discountType === 'percentage' ? '% off' : '₹ off'}
                    </strong>
                    {formData.minOrderAmount ? ` on orders above ₹${formData.minOrderAmount}` : ''}
                    {formData.expiresAt ? `, valid till ${formatDate(formData.expiresAt)}` : ''}
                  </p>
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary flex-1"
                  id="save-coupon-btn"
                >
                  {saving ? 'Saving...' : <><FiCheck /> {editing ? 'Update' : 'Create Coupon'}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
