import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiTag, FiX, FiCheck } from 'react-icons/fi';
import { categoryService } from '../../services';
import toast from 'react-hot-toast';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', slug: '' });

  const load = () => {
    setLoading(true);
    categoryService
      .getCategories()
      .then((res) => {
        setCategories(res.data.categories || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const generateSlug = (name) =>
    name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const openCreate = () => {
    setEditing(null);
    setFormData({ name: '', description: '', slug: '' });
    setShowForm(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setFormData({ name: cat.name, description: cat.description || '', slug: cat.slug });
    setShowForm(true);
  };

  const handleNameChange = (e) => {
    const name = e.target.value;
    setFormData((d) => ({ ...d, name, slug: generateSlug(name) }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) { toast.error('Category name is required'); return; }
    setSaving(true);
    try {
      if (editing) {
        await categoryService.updateCategory(editing._id, formData);
        toast.success('Category updated!');
      } else {
        await categoryService.createCategory(formData);
        toast.success('Category created!');
      }
      setShowForm(false);
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete category "${name}"? Products in this category will become uncategorized.`)) return;
    try {
      await categoryService.deleteCategory(id);
      toast.success('Category deleted!');
      setCategories((c) => c.filter((x) => x._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-secondary-900 dark:text-white">Categories</h1>
          <p className="text-secondary-500 text-sm mt-1">{categories.length} categories total</p>
        </div>
        <button onClick={openCreate} className="btn-primary" id="add-category-btn">
          <FiPlus /> Add Category
        </button>
      </div>

      {/* Category Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card p-5 skeleton h-32" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="card p-16 text-center">
          <FiTag className="text-5xl text-secondary-300 mx-auto mb-4" />
          <p className="text-xl font-semibold text-secondary-700 dark:text-secondary-300">No categories yet</p>
          <p className="text-secondary-500 text-sm mt-1">Create your first category to organize products</p>
          <button onClick={openCreate} className="btn-primary mt-6">
            <FiPlus /> Create First Category
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="card p-5 hover:shadow-hover transition-all group"
              id={`category-card-${cat.slug}`}
            >
              {/* Icon */}
              <div className="w-12 h-12 rounded-2xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center mb-4">
                <FiTag className="text-primary-600 text-xl" />
              </div>

              {/* Info */}
              <h3 className="font-bold text-secondary-900 dark:text-white text-base">{cat.name}</h3>
              <p className="text-secondary-500 text-sm mt-1 line-clamp-2">
                {cat.description || 'No description'}
              </p>
              <div className="flex items-center gap-2 mt-3">
                <code className="text-xs bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-400 px-2 py-0.5 rounded-lg">
                  /{cat.slug}
                </code>
                {cat.productCount > 0 && (
                  <span className="text-xs text-secondary-400">{cat.productCount} products</span>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(cat)}
                  className="btn-secondary btn-sm flex-1"
                  id={`edit-cat-${cat._id}`}
                >
                  <FiEdit2 /> Edit
                </button>
                <button
                  onClick={() => handleDelete(cat._id, cat.name)}
                  className="btn-danger btn-sm"
                  id={`delete-cat-${cat._id}`}
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}

          {/* Add New Card */}
          <button
            onClick={openCreate}
            className="card p-5 border-2 border-dashed border-secondary-200 dark:border-secondary-700
                       hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/10
                       transition-all flex flex-col items-center justify-center gap-3 text-secondary-400
                       hover:text-primary-600 min-h-[160px]"
          >
            <div className="w-12 h-12 rounded-2xl bg-secondary-100 dark:bg-secondary-800 flex items-center justify-center">
              <FiPlus className="text-xl" />
            </div>
            <span className="text-sm font-semibold">Add Category</span>
          </button>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowForm(false)}
          />
          <div className="relative card w-full max-w-md p-6 animate-scale-in z-10">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-secondary-900 dark:text-white">
                {editing ? 'Edit Category' : 'New Category'}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="p-2 rounded-xl text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-all"
              >
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Name */}
              <div>
                <label className="label" htmlFor="cat-name">Category Name *</label>
                <input
                  id="cat-name"
                  type="text"
                  value={formData.name}
                  onChange={handleNameChange}
                  className="input"
                  placeholder="e.g. Electronics"
                  required
                  autoFocus
                />
              </div>

              {/* Slug (auto-generated, editable) */}
              <div>
                <label className="label" htmlFor="cat-slug">
                  Slug
                  <span className="text-secondary-400 font-normal ml-1">(auto-generated)</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-secondary-400 text-sm shrink-0">/</span>
                  <input
                    id="cat-slug"
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData((d) => ({ ...d, slug: e.target.value }))}
                    className="input font-mono text-sm"
                    placeholder="electronics"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="label" htmlFor="cat-desc">Description</label>
                <textarea
                  id="cat-desc"
                  value={formData.description}
                  onChange={(e) => setFormData((d) => ({ ...d, description: e.target.value }))}
                  className="input resize-none"
                  rows={3}
                  placeholder="Brief description of this category"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary flex-1"
                  id="save-category-btn"
                >
                  {saving ? (
                    'Saving...'
                  ) : (
                    <>
                      <FiCheck /> {editing ? 'Update' : 'Create'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
