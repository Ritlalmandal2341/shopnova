import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiX, FiChevronDown, FiSliders, FiGrid, FiList } from 'react-icons/fi';
import { fetchProducts, selectProducts, selectProductsLoading, setFilters } from '../store/slices/productSlice';
import { categoryService } from '../services';
import ProductCard from '../components/product/ProductCard';

const sortOptions = [
  { label: 'Newest First', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'price' },
  { label: 'Price: High to Low', value: '-price' },
  { label: 'Best Rating', value: '-ratings.average' },
  { label: 'Most Popular', value: '-sold' },
  { label: 'Biggest Discount', value: '-discountPrice' },
];

const ratingOptions = [4, 3, 2, 1];

export default function ProductsPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const products = useSelector(selectProducts);
  const loading = useSelector(selectProductsLoading);
  const { total, page, pages } = useSelector((s) => s.products);
  const [categories, setCategories] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Local filter state
  const [filters, setLocalFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('price[gte]') || '',
    maxPrice: searchParams.get('price[lte]') || '',
    rating: searchParams.get('ratings.average[gte]') || '',
    sort: searchParams.get('sort') || '-createdAt',
    page: parseInt(searchParams.get('page')) || 1,
  });

  useEffect(() => {
    categoryService.getCategories().then((res) => setCategories(res.data.categories));
  }, []);

  useEffect(() => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.category) params.category = filters.category;
    if (filters.minPrice) params['price[gte]'] = filters.minPrice;
    if (filters.maxPrice) params['price[lte]'] = filters.maxPrice;
    if (filters.rating) params['ratings.average[gte]'] = filters.rating;
    params.sort = filters.sort;
    params.page = filters.page;
    params.limit = 12;

    dispatch(fetchProducts(params));
    setSearchParams(params);
  }, [filters, dispatch, setSearchParams]);

  const handleFilterChange = useCallback((key, value) => {
    setLocalFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  }, []);

  const clearFilters = () => {
    setLocalFilters({ search: '', category: '', minPrice: '', maxPrice: '', rating: '', sort: '-createdAt', page: 1 });
  };

  const activeFilterCount = [filters.category, filters.minPrice, filters.maxPrice, filters.rating]
    .filter(Boolean).length;

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950">
      {/* Page Header */}
      <div className="bg-white dark:bg-secondary-900 border-b border-secondary-100 dark:border-secondary-800">
        <div className="container-app py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="page-title">All Products</h1>
              <p className="page-subtitle">
                {loading ? 'Loading...' : `${total} products found`}
                {filters.search && ` for "${filters.search}"`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* Sort */}
              <div className="relative hidden md:block">
                <select
                  value={filters.sort}
                  onChange={(e) => handleFilterChange('sort', e.target.value)}
                  className="input appearance-none pr-10 py-2 text-sm w-48"
                  id="sort-select"
                >
                  {sortOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 pointer-events-none" />
              </div>
              {/* Mobile Filter Toggle */}
              <button
                id="filter-toggle-btn"
                onClick={() => setSidebarOpen(true)}
                className="flex md:hidden btn-secondary relative"
              >
                <FiSliders /> Filters
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary-600 text-white text-[10px] rounded-full flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container-app py-8">
        <div className="flex gap-8">
          {/* ===== SIDEBAR ===== */}
          {/* Desktop Sidebar */}
          <aside className="hidden md:block sidebar">
            <FilterSidebar
              categories={categories}
              filters={filters}
              onChange={handleFilterChange}
              onClear={clearFilters}
              activeCount={activeFilterCount}
            />
          </aside>

          {/* Mobile Sidebar Overlay */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 md:hidden">
              <div className="overlay" onClick={() => setSidebarOpen(false)} />
              <div className="absolute top-0 left-0 h-full w-80 bg-white dark:bg-secondary-900 shadow-2xl overflow-y-auto">
                <div className="flex items-center justify-between p-4 border-b border-secondary-100 dark:border-secondary-800">
                  <h3 className="font-bold text-secondary-900 dark:text-white">Filters</h3>
                  <button onClick={() => setSidebarOpen(false)} className="btn-ghost p-2">
                    <FiX />
                  </button>
                </div>
                <div className="p-4">
                  <FilterSidebar
                    categories={categories}
                    filters={filters}
                    onChange={handleFilterChange}
                    onClear={() => { clearFilters(); setSidebarOpen(false); }}
                    activeCount={activeFilterCount}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ===== PRODUCTS ===== */}
          <div className="flex-1 min-w-0">
            {/* Active Filters Chips */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {filters.category && (
                  <FilterChip
                    label={categories.find((c) => c._id === filters.category)?.name || 'Category'}
                    onRemove={() => handleFilterChange('category', '')}
                  />
                )}
                {(filters.minPrice || filters.maxPrice) && (
                  <FilterChip
                    label={`₹${filters.minPrice || '0'} - ₹${filters.maxPrice || '∞'}`}
                    onRemove={() => { handleFilterChange('minPrice', ''); handleFilterChange('maxPrice', ''); }}
                  />
                )}
                {filters.rating && (
                  <FilterChip
                    label={`${filters.rating}★ & above`}
                    onRemove={() => handleFilterChange('rating', '')}
                  />
                )}
                <button onClick={clearFilters} className="text-xs text-error hover:underline font-medium">
                  Clear all
                </button>
              </div>
            )}

            {loading ? (
              <div className="product-grid">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="card overflow-hidden">
                    <div className="skeleton aspect-square" />
                    <div className="p-3 space-y-2">
                      <div className="skeleton h-3 w-16 rounded" />
                      <div className="skeleton h-4 w-full rounded" />
                      <div className="skeleton h-5 w-20 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="font-heading text-xl font-bold text-secondary-700 dark:text-secondary-300">
                  No products found
                </h3>
                <p className="text-secondary-500 mt-2">Try adjusting your filters or search query</p>
                <button onClick={clearFilters} className="btn-primary mt-6">Clear Filters</button>
              </div>
            ) : (
              <>
                <div className="product-grid">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {pages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-10">
                    <button
                      disabled={page <= 1}
                      onClick={() => handleFilterChange('page', page - 1)}
                      className="btn-secondary btn-sm disabled:opacity-40"
                    >
                      Previous
                    </button>
                    {[...Array(Math.min(pages, 7))].map((_, i) => {
                      const pageNum = i + 1;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handleFilterChange('page', pageNum)}
                          className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all ${
                            pageNum === page
                              ? 'bg-primary-600 text-white shadow-md'
                              : 'btn-secondary'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button
                      disabled={page >= pages}
                      onClick={() => handleFilterChange('page', page + 1)}
                      className="btn-secondary btn-sm disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterSidebar({ categories, filters, onChange, onClear, activeCount }) {
  return (
    <div className="space-y-6">
      {activeCount > 0 && (
        <button onClick={onClear} className="w-full btn-danger btn-sm">
          <FiX /> Clear All Filters ({activeCount})
        </button>
      )}

      {/* Categories */}
      <div>
        <h3 className="font-semibold text-secondary-900 dark:text-white mb-3 text-sm">Category</h3>
        <div className="space-y-1">
          <label className="flex items-center gap-2 cursor-pointer py-1">
            <input
              type="radio"
              name="category"
              value=""
              checked={!filters.category}
              onChange={() => onChange('category', '')}
              className="text-primary-600"
            />
            <span className="text-sm text-secondary-700 dark:text-secondary-300">All Categories</span>
          </label>
          {categories.map((cat) => (
            <label key={cat._id} className="flex items-center gap-2 cursor-pointer py-1">
              <input
                type="radio"
                name="category"
                value={cat._id}
                checked={filters.category === cat._id}
                onChange={() => onChange('category', cat._id)}
                className="text-primary-600"
              />
              <span className="text-sm text-secondary-700 dark:text-secondary-300">{cat.name}</span>
              <span className="ml-auto text-xs text-secondary-400">{cat.productCount}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="divider" />

      {/* Price Range */}
      <div>
        <h3 className="font-semibold text-secondary-900 dark:text-white mb-3 text-sm">Price Range</h3>
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="label text-xs">Min (₹)</label>
            <input
              type="number"
              value={filters.minPrice}
              onChange={(e) => onChange('minPrice', e.target.value)}
              placeholder="0"
              className="input py-2 text-sm"
              min="0"
            />
          </div>
          <div className="flex-1">
            <label className="label text-xs">Max (₹)</label>
            <input
              type="number"
              value={filters.maxPrice}
              onChange={(e) => onChange('maxPrice', e.target.value)}
              placeholder="∞"
              className="input py-2 text-sm"
              min="0"
            />
          </div>
        </div>
        {/* Quick Price Buttons */}
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[['0', '500'], ['500', '2000'], ['2000', '10000'], ['10000', '']].map(([min, max]) => (
            <button
              key={`${min}-${max}`}
              onClick={() => { onChange('minPrice', min); onChange('maxPrice', max); }}
              className="text-xs px-2 py-1 rounded-lg border border-secondary-200 dark:border-secondary-700 
                         hover:border-primary-400 hover:text-primary-600 transition-all text-secondary-600 dark:text-secondary-400"
            >
              {max ? `₹${min}-${max}` : `₹${min}+`}
            </button>
          ))}
        </div>
      </div>

      <div className="divider" />

      {/* Rating */}
      <div>
        <h3 className="font-semibold text-secondary-900 dark:text-white mb-3 text-sm">Minimum Rating</h3>
        <div className="space-y-1">
          <label className="flex items-center gap-2 cursor-pointer py-1">
            <input
              type="radio"
              name="rating"
              value=""
              checked={!filters.rating}
              onChange={() => onChange('rating', '')}
              className="text-primary-600"
            />
            <span className="text-sm text-secondary-700 dark:text-secondary-300">Any Rating</span>
          </label>
          {ratingOptions.map((r) => (
            <label key={r} className="flex items-center gap-2 cursor-pointer py-1">
              <input
                type="radio"
                name="rating"
                value={r}
                checked={filters.rating === String(r)}
                onChange={() => onChange('rating', String(r))}
                className="text-primary-600"
              />
              <span className="text-sm text-secondary-700 dark:text-secondary-300 flex items-center gap-1">
                {[...Array(r)].map((_, i) => (
                  <span key={i} className="text-accent-500 text-xs">★</span>
                ))}
                <span className="text-secondary-500">& above</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="divider" />

      {/* Sort (mobile only) */}
      <div className="md:hidden">
        <h3 className="font-semibold text-secondary-900 dark:text-white mb-3 text-sm">Sort By</h3>
        <select
          value={filters.sort}
          onChange={(e) => onChange('sort', e.target.value)}
          className="input text-sm"
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 text-xs font-medium rounded-xl border border-primary-200 dark:border-primary-700">
      {label}
      <button onClick={onRemove} className="hover:text-primary-900 dark:hover:text-primary-100">
        <FiX className="text-xs" />
      </button>
    </span>
  );
}
