import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  FiUser, FiPackage, FiHeart, FiMapPin, FiEdit2, FiCamera, FiShield,
  FiClock, FiPlus, FiTrash2, FiCheck,
} from 'react-icons/fi';
import { selectUser, getMe } from '../store/slices/authSlice';
import { userService, orderService } from '../services';
import toast from 'react-hot-toast';

const tabs = [
  { id: 'profile', label: 'Profile', icon: FiUser },
  { id: 'orders', label: 'My Orders', icon: FiPackage },
  { id: 'wishlist', label: 'Wishlist', icon: FiHeart },
  { id: 'addresses', label: 'Addresses', icon: FiMapPin },
  { id: 'security', label: 'Security', icon: FiShield },
];

const ORDER_STATUS_STYLES = {
  pending:    'badge-warning',
  processing: 'badge-info',
  shipped:    'badge-primary',
  delivered:  'badge-success',
  cancelled:  'badge-error',
  return_requested: 'badge-warning',
  returned:   'badge-error',
};

export default function DashboardPage() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const [activeTab, setActiveTab] = useState('profile');
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [profileData, setProfileData] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const [avatarLoading, setAvatarLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'orders') {
      setOrdersLoading(true);
      orderService.getMyOrders().then((res) => {
        setOrders(res.data.orders);
        setOrdersLoading(false);
      }).catch(() => setOrdersLoading(false));
    }
  }, [activeTab]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be less than 2MB');
      return;
    }

    const formData = new FormData();
    formData.append('avatar', file);

    setAvatarLoading(true);
    try {
      await userService.uploadAvatar(formData);
      dispatch(getMe());
      toast.success('Profile picture updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload image');
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleProfileSave = async () => {
    setSaving(true);
    try {
      await userService.updateProfile(profileData);
      dispatch(getMe());
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      await userService.changePassword?.({ currentPassword: passwordData.currentPassword, newPassword: passwordData.newPassword });
      toast.success('Password changed!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950">
      <div className="container-app py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="relative group cursor-pointer">
            <input 
              type="file" 
              id="avatarUpload" 
              className="hidden" 
              accept="image/*" 
              onChange={handleAvatarChange}
              disabled={avatarLoading}
            />
            <label htmlFor="avatarUpload" className="cursor-pointer block relative rounded-2xl overflow-hidden shadow-sm">
              {user?.avatar?.url ? (
                <img src={user.avatar.url} alt={user.name} className={`w-16 h-16 object-cover transition-opacity ${avatarLoading ? 'opacity-50' : 'group-hover:opacity-80'}`} />
              ) : (
                <div className={`w-16 h-16 bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center transition-opacity ${avatarLoading ? 'opacity-50' : 'group-hover:opacity-80'}`}>
                  <span className="text-primary-600 font-bold text-2xl">{user?.name?.charAt(0)}</span>
                </div>
              )}
              {avatarLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
            </label>
            <label htmlFor="avatarUpload" className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-white shadow-md cursor-pointer transition-transform group-hover:scale-110 ${avatarLoading ? 'bg-secondary-400' : 'bg-primary-600 hover:bg-primary-700'}`}>
              <FiCamera className="text-[10px]" />
            </label>
          </div>
          <div>
            <h1 className="text-2xl font-heading font-bold text-secondary-900 dark:text-white">{user?.name}</h1>
            <p className="text-secondary-500 text-sm">{user?.email}</p>
            <span className={`badge-${user?.role === 'admin' ? 'primary' : 'info'} mt-1`}>
              {user?.role === 'admin' ? 'Admin' : 'Customer'}
            </span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar */}
          <aside className="md:w-56 shrink-0">
            <nav className="card p-2 space-y-1">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  id={`tab-${id}`}
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${
                    activeTab === id
                      ? 'bg-primary-600 text-white shadow-md'
                      : 'text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700'
                  }`}
                >
                  <Icon className="text-base shrink-0" />
                  {label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
              <div className="card p-6 space-y-6">
                <h2 className="text-lg font-bold text-secondary-900 dark:text-white">Profile Information</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Full Name</label>
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => setProfileData((d) => ({ ...d, name: e.target.value }))}
                      className="input"
                      id="profile-name"
                    />
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input type="email" value={user?.email} className="input opacity-60" disabled />
                  </div>
                  <div>
                    <label className="label">Phone</label>
                    <input
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => setProfileData((d) => ({ ...d, phone: e.target.value }))}
                      className="input"
                      placeholder="+91 XXXXX XXXXX"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  {user?.isEmailVerified ? (
                    <span className="flex items-center gap-1.5 text-green-600">
                      <FiCheck /> Email Verified
                    </span>
                  ) : (
                    <span className="text-amber-600">Email not verified</span>
                  )}
                </div>
                <button onClick={handleProfileSave} disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}

            {/* ORDERS TAB */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-secondary-900 dark:text-white">My Orders</h2>
                {ordersLoading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => <div key={i} className="card p-6 skeleton h-24" />)}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="card p-12 text-center">
                    <FiPackage className="text-4xl text-secondary-300 mx-auto mb-4" />
                    <p className="font-semibold text-secondary-700 dark:text-secondary-300">No orders yet</p>
                    <Link to="/products" className="btn-primary mt-4">Start Shopping</Link>
                  </div>
                ) : (
                  orders.map((order) => (
                    <div key={order._id} className="card p-5">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <p className="font-bold text-secondary-900 dark:text-white">{order.orderNumber}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <FiClock className="text-secondary-400 text-xs" />
                            <span className="text-xs text-secondary-500">
                              {new Date(order.createdAt).toLocaleDateString('en-IN')}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={ORDER_STATUS_STYLES[order.orderStatus] || 'badge-info'}>
                            {order.orderStatus.replace('_', ' ')}
                          </span>
                          <p className="font-bold text-primary-600 mt-1">₹{order.totalPrice.toLocaleString('en-IN')}</p>
                        </div>
                      </div>
                      <div className="flex gap-3 overflow-x-auto pb-2">
                        {order.items.slice(0, 4).map((item, i) => (
                          <img
                            key={i}
                            src={item.image || 'https://via.placeholder.com/60'}
                            alt={item.name}
                            className="w-14 h-14 rounded-xl object-cover shrink-0 bg-secondary-100"
                          />
                        ))}
                        {order.items.length > 4 && (
                          <div className="w-14 h-14 rounded-xl bg-secondary-100 dark:bg-secondary-700 flex items-center justify-center shrink-0">
                            <span className="text-secondary-500 text-sm font-semibold">+{order.items.length - 4}</span>
                          </div>
                        )}
                      </div>
                      <Link to={`/orders/${order._id}`} className="btn-secondary btn-sm mt-3 inline-flex">
                        View Details
                      </Link>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* WISHLIST TAB */}
            {activeTab === 'wishlist' && (
              <div className="card p-6">
                <h2 className="text-lg font-bold text-secondary-900 dark:text-white mb-6">My Wishlist</h2>
                {user?.wishlist?.length === 0 ? (
                  <div className="text-center py-8">
                    <FiHeart className="text-4xl text-secondary-300 mx-auto mb-4" />
                    <p className="text-secondary-500">Your wishlist is empty</p>
                    <Link to="/products" className="btn-primary mt-4">Explore Products</Link>
                  </div>
                ) : (
                  <div className="product-grid">
                    {user.wishlist?.map((product) => (
                      <Link key={product._id} to={`/products/${product.slug || product._id}`} className="card-hover p-3">
                        <img src={product.images?.[0]?.url} alt={product.name} className="w-full aspect-square object-cover rounded-xl mb-2" />
                        <p className="text-sm font-semibold line-clamp-2">{product.name}</p>
                        <p className="text-primary-600 font-bold text-sm">₹{(product.discountPrice || product.price).toLocaleString('en-IN')}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ADDRESSES TAB */}
            {activeTab === 'addresses' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-bold text-secondary-900 dark:text-white">Saved Addresses</h2>
                  <button className="btn-primary btn-sm"><FiPlus /> Add Address</button>
                </div>
                {user?.addresses?.length === 0 ? (
                  <div className="card p-10 text-center">
                    <FiMapPin className="text-4xl text-secondary-300 mx-auto mb-4" />
                    <p className="text-secondary-500">No saved addresses</p>
                  </div>
                ) : (
                  user?.addresses?.map((addr) => (
                    <div key={addr._id} className="card p-5 flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-secondary-900 dark:text-white">
                          {addr.name} {addr.isDefault && <span className="badge-success ml-2 text-[10px]">Default</span>}
                        </p>
                        <p className="text-secondary-500 text-sm">{addr.street}, {addr.city}, {addr.state} - {addr.zip}</p>
                        <p className="text-secondary-500 text-sm">{addr.country}</p>
                      </div>
                      <div className="flex gap-2">
                        <button className="btn-ghost btn-sm"><FiEdit2 /></button>
                        <button className="btn-danger btn-sm"><FiTrash2 /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* SECURITY TAB */}
            {activeTab === 'security' && (
              <div className="card p-6">
                <h2 className="text-lg font-bold text-secondary-900 dark:text-white mb-6">Change Password</h2>
                <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                  {['currentPassword', 'newPassword', 'confirmPassword'].map((field) => (
                    <div key={field}>
                      <label className="label">{field.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}</label>
                      <input
                        type="password"
                        value={passwordData[field]}
                        onChange={(e) => setPasswordData((d) => ({ ...d, [field]: e.target.value }))}
                        className="input"
                        placeholder="••••••••"
                        required
                      />
                    </div>
                  ))}
                  <button type="submit" className="btn-primary">Update Password</button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
