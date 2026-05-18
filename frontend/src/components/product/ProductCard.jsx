import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiHeart, FiShoppingCart, FiStar, FiZap } from 'react-icons/fi';
import { addToCart, openCart } from '../../store/slices/cartSlice';
import { selectIsAuthenticated } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  const effectivePrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const discountPct = product.discountPrice > 0
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;
  const isOutOfStock = product.stock === 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in to add items to cart');
      return;
    }
    if (isOutOfStock) return;

    setAddingToCart(true);
    try {
      await dispatch(addToCart({ productId: product._id, quantity: 1 })).unwrap();
      dispatch(openCart());
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err || 'Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in to save items');
      return;
    }
    setIsWishlisted((w) => !w);
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
  };

  return (
    <Link
      to={`/products/${product.slug || product._id}`}
      id={`product-card-${product._id}`}
      className="card-hover group flex flex-col overflow-hidden"
    >
      {/* Image Container */}
      <div className="relative overflow-hidden bg-secondary-50 dark:bg-secondary-700">
        <img
          src={product.images?.[0]?.url || 'https://via.placeholder.com/300x300'}
          alt={product.name}
          className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {discountPct > 0 && (
            <span className="badge bg-error text-white text-[10px] font-bold px-2 py-0.5">
              -{discountPct}%
            </span>
          )}
          {product.isFeatured && (
            <span className="badge bg-accent-500 text-white text-[10px] font-bold px-2 py-0.5 flex items-center gap-0.5">
              <FiZap className="text-[9px]" /> HOT
            </span>
          )}
          {isOutOfStock && (
            <span className="badge bg-secondary-600 text-white text-[10px] font-bold px-2 py-0.5">
              OUT OF STOCK
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          id={`wishlist-${product._id}`}
          onClick={handleWishlist}
          className={`absolute top-2 right-2 w-9 h-9 rounded-full flex items-center justify-center
                      transition-all duration-200 shadow-md
                      ${isWishlisted
                        ? 'bg-red-500 text-white scale-110'
                        : 'bg-white/90 text-secondary-500 hover:text-red-500 hover:bg-white opacity-0 group-hover:opacity-100'
                      }`}
        >
          <FiHeart className={`text-sm ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Add Button */}
        <div className="absolute bottom-0 inset-x-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button
            id={`add-to-cart-${product._id}`}
            onClick={handleAddToCart}
            disabled={isOutOfStock || addingToCart}
            className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold
                       flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {addingToCart ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Adding...
              </span>
            ) : (
              <>
                <FiShoppingCart className="text-base" />
                {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-3 flex-1 flex flex-col">
        <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-1 font-medium">
          {product.category?.name || 'General'}
        </p>
        <h3 className="text-sm font-semibold text-secondary-900 dark:text-white line-clamp-2 leading-snug flex-1">
          {product.name}
        </h3>

        {/* Rating */}
        {product.ratings?.count > 0 && (
          <div className="flex items-center gap-1 mt-1.5">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <FiStar
                  key={i}
                  className={`text-[11px] ${
                    i < Math.round(product.ratings.average)
                      ? 'text-accent-500 fill-current'
                      : 'text-secondary-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] text-secondary-500">({product.ratings.count})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-base font-bold text-secondary-900 dark:text-white">
            ₹{effectivePrice.toLocaleString('en-IN')}
          </span>
          {discountPct > 0 && (
            <span className="text-xs text-secondary-400 line-through">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {/* Stock warning */}
        {product.stock > 0 && product.stock <= 5 && (
          <p className="text-[11px] text-orange-500 font-medium mt-1">
            Only {product.stock} left!
          </p>
        )}
      </div>
    </Link>
  );
}
