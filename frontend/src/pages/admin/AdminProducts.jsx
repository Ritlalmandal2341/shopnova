import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiPackage } from 'react-icons/fi';
import { productService, categoryService } from '../../services';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    name: '', description: '', price: '', discountPrice: '', category: '',
    brand: '', stock: '', isFeatured: false,
  });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      productService.getProducts({ limit: 50 }),
      categoryService.getCategories(),
    ]).then(([prodRes, catRes]) => {
      setProducts(prodRes.data.products);
      setCategories(catRes.data.categories);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleEdit = (product) => {
    setEditing(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      discountPrice: product.discountPrice || '',
      category: product.category?._id || '',
      brand: product.brand || '',
      stock: product.stock,
      isFeatured: product.isFeatured,
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await productService.updateProduct(editing._id, formData);
        toast.success('Product updated!');
      } else {
        await productService.createProduct(formData);
        toast.success('Product created!');
      }
      setShowForm(false);
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await productService.deleteProduct(id);
      toast.success('Product deleted!');
      setProducts((p) => p.filter((x) => x._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-heading font-bold text-secondary-900 dark:text-white">Products</h1>
        <button onClick={() => { setEditing(null); setFormData({ name:'',description:'',price:'',discountPrice:'',category:'',brand:'',stock:'',isFeatured:false }); setShowForm(true); }} className="btn-primary">
          <FiPlus /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input pl-10"
          placeholder="Search products..."
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-secondary-50 dark:bg-secondary-800">
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Product</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Category</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Price</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Stock</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Sales</th>
                <th className="text-left px-4 py-3 text-secondary-500 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100 dark:divide-secondary-700">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-4"><div className="skeleton h-8 rounded" /></td></tr>
                ))
              ) : filtered.map((product) => (
                <tr key={product._id} className="hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <img src={product.images?.[0]?.url || 'https://via.placeholder.com/40'} alt={product.name} className="w-10 h-10 rounded-xl object-cover bg-secondary-100" />
                      <div>
                        <p className="font-semibold text-secondary-900 dark:text-white truncate max-w-xs">{product.name}</p>
                        {product.isFeatured && <span className="badge-warning text-[10px]">Featured</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-secondary-600 dark:text-secondary-400">{product.category?.name}</td>
                  <td className="px-4 py-4">
                    <p className="font-bold text-secondary-900 dark:text-white">₹{product.discountPrice || product.price}</p>
                    {product.discountPrice > 0 && <p className="text-xs text-secondary-400 line-through">₹{product.price}</p>}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`font-semibold ${product.stock === 0 ? 'text-error' : product.stock <= 5 ? 'text-amber-500' : 'text-green-600'}`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-secondary-600 dark:text-secondary-400">{product.sold}</td>
                  <td className="px-4 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(product)} className="btn-secondary btn-sm">
                        <FiEdit2 />
                      </button>
                      <button onClick={() => handleDelete(product._id)} className="btn-danger btn-sm">
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="overlay" onClick={() => setShowForm(false)} />
          <div className="relative card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 animate-scale-in">
            <h2 className="text-xl font-bold text-secondary-900 dark:text-white mb-6">
              {editing ? 'Edit Product' : 'Add New Product'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="label">Product Name</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData((d) => ({ ...d, name: e.target.value }))} className="input" required />
                </div>
                <div>
                  <label className="label">Price (₹)</label>
                  <input type="number" value={formData.price} onChange={(e) => setFormData((d) => ({ ...d, price: e.target.value }))} className="input" required min="0" />
                </div>
                <div>
                  <label className="label">Discount Price (₹)</label>
                  <input type="number" value={formData.discountPrice} onChange={(e) => setFormData((d) => ({ ...d, discountPrice: e.target.value }))} className="input" min="0" />
                </div>
                <div>
                  <label className="label">Category</label>
                  <select value={formData.category} onChange={(e) => setFormData((d) => ({ ...d, category: e.target.value }))} className="input" required>
                    <option value="">Select Category</option>
                    {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Brand</label>
                  <input type="text" value={formData.brand} onChange={(e) => setFormData((d) => ({ ...d, brand: e.target.value }))} className="input" />
                </div>
                <div>
                  <label className="label">Stock</label>
                  <input type="number" value={formData.stock} onChange={(e) => setFormData((d) => ({ ...d, stock: e.target.value }))} className="input" required min="0" />
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <input type="checkbox" id="isFeatured" checked={formData.isFeatured} onChange={(e) => setFormData((d) => ({ ...d, isFeatured: e.target.checked }))} className="w-4 h-4 text-primary-600 rounded" />
                  <label htmlFor="isFeatured" className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Featured Product</label>
                </div>
                <div className="md:col-span-2">
                  <label className="label">Description</label>
                  <textarea value={formData.description} onChange={(e) => setFormData((d) => ({ ...d, description: e.target.value }))} className="input resize-none" rows={4} required />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editing ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
