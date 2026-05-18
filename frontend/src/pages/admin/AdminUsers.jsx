import { useEffect, useState } from 'react';
import { FiSearch, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import { userService } from '../../services';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    userService.getAllUsers({ limit: 50 })
      .then((res) => { setUsers(res.data.users); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleToggle = async (userId) => {
    try {
      const res = await userService.toggleUserActive(userId);
      setUsers((u) => u.map((x) => x._id === userId ? { ...x, isActive: res.data.isActive } : x));
      toast.success('User status updated!');
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-heading font-bold text-secondary-900 dark:text-white">
          Users <span className="text-secondary-400 text-lg font-normal">({users.length})</span>
        </h1>
      </div>
      <div className="relative max-w-sm">
        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" placeholder="Search users..." />
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-secondary-50 dark:bg-secondary-800">
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">User</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Role</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Joined</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Email Verified</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Status</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100 dark:divide-secondary-700">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-4"><div className="skeleton h-8 rounded" /></td></tr>
                ))
              ) : filtered.map((user) => (
                <tr key={user._id} className="hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      {user.avatar?.url ? (
                        <img src={user.avatar.url} alt={user.name} className="w-9 h-9 rounded-full object-cover" />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                          <span className="text-primary-600 font-bold text-sm">{user.name?.charAt(0)}</span>
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-secondary-900 dark:text-white">{user.name}</p>
                        <p className="text-secondary-500 text-xs">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={user.role === 'admin' ? 'badge-primary' : 'badge-info'}>{user.role}</span>
                  </td>
                  <td className="px-4 py-4 text-secondary-500 text-xs">
                    {new Date(user.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-4">
                    <span className={user.isEmailVerified ? 'badge-success' : 'badge-warning'}>
                      {user.isEmailVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className={user.isActive ? 'badge-success' : 'badge-error'}>
                      {user.isActive ? 'Active' : 'Banned'}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <button
                      onClick={() => handleToggle(user._id)}
                      className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${user.isActive ? 'text-error hover:text-red-700' : 'text-green-600 hover:text-green-800'}`}
                    >
                      {user.isActive ? <FiToggleLeft className="text-xl" /> : <FiToggleRight className="text-xl" />}
                      {user.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
