import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FiStar, FiShoppingCart, FiHeart, FiShare2, FiTruck, FiShield, FiRefreshCw,
  FiMinus, FiPlus, FiChevronRight, FiCheck, FiZap,
} from 'react-icons/fi';
import { fetchProduct, selectCurrentProduct, selectProductsLoading } from '../store/slices/productSlice';
import { addToCart, openCart } from '../store/slices/cartSlice';
import { selectIsAuthenticated, selectUser } from '../store/slices/authSlice';
import { productService } from '../services';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const product = useSelector(selectCurrentProduct);
  const loading = useSelector(selectProductsLoading);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    dispatch(fetchProduct(id));
    window.scrollTo(0, 0);
  }, [id, dispatch]);

  const effectivePrice = product?.discountPrice > 0 ? product.discountPrice : product?.price;
  const discountPct = product?.discountPrice > 0
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) { toast.error('Please sign in to add to cart'); navigate('/login'); return; }
    setAddingToCart(true);
    try {
      await dispatch(addToCart({ productId: product._id, quantity })).unwrap();
      dispatch(openCart());
      toast.success(`${product.name} added to cart!`);
    } catch (err) {
      toast.error(err || 'Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please sign in to submit a review'); return; }
    setSubmittingReview(true);
    try {
      await productService.createReview(product._id, reviewForm);
      toast.success('Review submitted!');
      dispatch(fetchProduct(id));
      setReviewForm({ rating: 5, title: '', comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading || !product) {
    return (
      <div className="container-app py-10">
        <div className="grid md:grid-cols-2 gap-10">
          <div className="space-y-3">
            <div className="skeleton aspect-square rounded-2xl" />
            <div className="flex gap-3">
              {[...Array(4)].map((_, i) => <div key={i} className="skeleton w-20 h-20 rounded-xl" />)}
            </div>
          </div>
          <div className="space-y-4 py-4">
            <div className="skeleton h-8 w-3/4 rounded" />
            <div className="skeleton h-5 w-1/2 rounded" />
            <div className="skeleton h-10 w-1/3 rounded" />
            <div className="skeleton h-24 w-full rounded" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-secondary-50 dark:bg-secondary-950 min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-white dark:bg-secondary-900 border-b border-secondary-100 dark:border-secondary-800">
        <div className="container-app py-3">
          <nav className="flex items-center gap-2 text-sm text-secondary-500">
            <a href="/" className="hover:text-primary-600">Home</a>
            <FiChevronRight className="text-xs" />
            <a href="/products" className="hover:text-primary-600">Products</a>
            <FiChevronRight className="text-xs" />
            <a href={`/products?category=${product.category?._id}`} className="hover:text-primary-600">
              {product.category?.name}
            </a>
            <FiChevronRight className="text-xs" />
            <span className="text-secondary-900 dark:text-white truncate max-w-xs">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="container-app py-8">
        {/* ===== MAIN PRODUCT SECTION ===== */}
        <div className="grid md:grid-cols-2 gap-10 mb-12">
          {/* Image Gallery */}
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-secondary-800 border border-secondary-100 dark:border-secondary-700 aspect-square">
              <img
                src={product.images?.[selectedImage]?.url || 'https://via.placeholder.com/600'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {discountPct > 0 && (
                <span className="absolute top-4 left-4 badge bg-error text-white text-sm font-bold px-3 py-1">
                  -{discountPct}% OFF
                </span>
              )}
              <button
                onClick={() => setIsWishlisted((w) => !w)}
                className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center
                            shadow-md transition-all ${isWishlisted ? 'bg-red-500 text-white' : 'bg-white text-secondary-500 hover:text-red-500'}`}
              >
                <FiHeart className={isWishlisted ? 'fill-current' : ''} />
              </button>
            </div>
            {/* Thumbnails */}
            {product.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImage === i ? 'border-primary-500 shadow-md' : 'border-secondary-200 dark:border-secondary-600'
                    }`}
                  >
                    <img src={img.url} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-5">
            {/* Category & Brand */}
            <div className="flex items-center gap-3">
              <span className="badge-primary">{product.category?.name}</span>
              {product.brand && <span className="text-sm text-secondary-500">by <strong className="text-secondary-700 dark:text-secondary-300">{product.brand}</strong></span>}
            </div>

            <h1 className="text-2xl md:text-3xl font-heading font-bold text-secondary-900 dark:text-white leading-tight">
              {product.name}
            </h1>

            {/* Rating */}
            {product.ratings?.count > 0 && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 bg-accent-500 text-white px-3 py-1 rounded-xl">
                  <FiStar className="fill-current text-sm" />
                  <span className="font-bold text-sm">{product.ratings.average.toFixed(1)}</span>
                </div>
                <span className="text-sm text-secondary-500">{product.ratings.count} reviews</span>
                <span className="text-sm text-green-600 font-medium">{product.sold} sold</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-end gap-4">
              <span className="text-4xl font-bold text-secondary-900 dark:text-white">
                ₹{effectivePrice?.toLocaleString('en-IN')}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-xl text-secondary-400 line-through">
                    ₹{product.price?.toLocaleString('en-IN')}
                  </span>
                  <span className="text-green-600 font-semibold text-sm">
                    Save ₹{(product.price - effectivePrice).toLocaleString('en-IN')}
                  </span>
                </>
              )}
            </div>

            {/* Short Description */}
            {product.shortDescription && (
              <p className="text-secondary-600 dark:text-secondary-400 leading-relaxed">
                {product.shortDescription}
              </p>
            )}

            {/* Stock status */}
            <div className="flex items-center gap-2">
              {product.stock > 0 ? (
                <>
                  <FiCheck className="text-green-500" />
                  <span className="text-green-600 font-medium text-sm">
                    {product.stock <= 5 ? `Only ${product.stock} left!` : 'In Stock'}
                  </span>
                </>
              ) : (
                <span className="text-error font-medium text-sm">Out of Stock</span>
              )}
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4">
              <label className="label mb-0">Qty:</label>
              <div className="flex items-center border border-secondary-200 dark:border-secondary-600 rounded-xl overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-4 py-2.5 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                >
                  <FiMinus />
                </button>
                <span className="px-4 py-2.5 font-semibold min-w-[3rem] text-center text-secondary-900 dark:text-white">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={quantity >= product.stock}
                  className="px-4 py-2.5 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors disabled:opacity-40"
                >
                  <FiPlus />
                </button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex gap-3">
              <button
                id="add-to-cart-btn"
                onClick={handleAddToCart}
                disabled={product.stock === 0 || addingToCart}
                className="btn-outline flex-1 py-3.5"
              >
                <FiShoppingCart />
                {addingToCart ? 'Adding...' : 'Add to Cart'}
              </button>
              <button
                id="buy-now-btn"
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="btn-primary flex-1 py-3.5 text-base"
              >
                <FiZap /> Buy Now
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { icon: FiTruck, text: 'Free Delivery above ₹500' },
                { icon: FiShield, text: '100% Secure Payment' },
                { icon: FiRefreshCw, text: '30-Day Easy Returns' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex flex-col items-center text-center gap-1 p-3 bg-secondary-50 dark:bg-secondary-800 rounded-xl">
                  <Icon className="text-primary-600 text-lg" />
                  <p className="text-xs text-secondary-600 dark:text-secondary-400">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ===== TABS ===== */}
        <div className="card overflow-hidden">
          <div className="flex border-b border-secondary-100 dark:border-secondary-700">
            {[
              { id: 'description', label: 'Description' },
              { id: 'specs', label: 'Specifications' },
              { id: 'reviews', label: `Reviews (${product.reviews?.length || 0})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 text-sm font-semibold transition-all border-b-2 ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-secondary-500 hover:text-secondary-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'description' && (
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-secondary-700 dark:text-secondary-300 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
                {product.features?.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-bold text-secondary-900 dark:text-white mb-3">Key Features</h3>
                    <ul className="space-y-2">
                      {product.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-secondary-700 dark:text-secondary-300">
                          <FiCheck className="text-green-500 mt-0.5 shrink-0" /> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'specs' && (
              <div>
                {product.specifications?.length > 0 ? (
                  <table className="w-full text-sm">
                    <tbody>
                      {product.specifications.map(({ key, value }, i) => (
                        <tr key={i} className={i % 2 === 0 ? 'bg-secondary-50 dark:bg-secondary-800' : ''}>
                          <td className="px-4 py-3 font-medium text-secondary-700 dark:text-secondary-300 w-1/3">{key}</td>
                          <td className="px-4 py-3 text-secondary-600 dark:text-secondary-400">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-secondary-500 text-center py-8">No specifications available</p>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                {/* Rating Summary */}
                {product.ratings?.count > 0 && (
                  <div className="flex items-center gap-8 p-6 bg-secondary-50 dark:bg-secondary-800 rounded-2xl mb-6">
                    <div className="text-center">
                      <p className="text-5xl font-bold text-secondary-900 dark:text-white">{product.ratings.average.toFixed(1)}</p>
                      <div className="flex justify-center mt-1">
                        {[...Array(5)].map((_, i) => (
                          <FiStar key={i} className={`${i < Math.round(product.ratings.average) ? 'text-accent-500 fill-current' : 'text-secondary-300'} text-lg`} />
                        ))}
                      </div>
                      <p className="text-secondary-500 text-sm mt-1">{product.ratings.count} reviews</p>
                    </div>
                  </div>
                )}

                {/* Write Review */}
                {isAuthenticated && (
                  <form onSubmit={handleReviewSubmit} className="card p-5 mb-6">
                    <h3 className="font-bold text-secondary-900 dark:text-white mb-4">Write a Review</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="label">Rating</label>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => setReviewForm((f) => ({ ...f, rating: r }))}
                              className="text-2xl transition-transform hover:scale-110"
                            >
                              <FiStar className={r <= reviewForm.rating ? 'text-accent-500 fill-current' : 'text-secondary-300'} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="label">Review Title</label>
                        <input
                          type="text"
                          value={reviewForm.title}
                          onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                          className="input"
                          placeholder="Summarize your experience"
                          required
                        />
                      </div>
                      <div>
                        <label className="label">Review</label>
                        <textarea
                          value={reviewForm.comment}
                          onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                          className="input resize-none"
                          rows={4}
                          placeholder="Share your detailed experience with this product"
                          required
                        />
                      </div>
                      <button type="submit" disabled={submittingReview} className="btn-primary">
                        {submittingReview ? 'Submitting...' : 'Submit Review'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Review List */}
                <div className="space-y-4">
                  {product.reviews?.map((review) => (
                    <div key={review._id} className="card p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                          <span className="text-primary-600 font-bold text-sm">
                            {review.user?.name?.charAt(0)?.toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-secondary-900 dark:text-white">{review.user?.name}</p>
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <FiStar key={i} className={`text-xs ${i < review.rating ? 'text-accent-500 fill-current' : 'text-secondary-300'}`} />
                            ))}
                          </div>
                        </div>
                        <span className="ml-auto text-xs text-secondary-400">
                          {new Date(review.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <h4 className="font-semibold text-secondary-900 dark:text-white text-sm mb-1">{review.title}</h4>
                      <p className="text-secondary-600 dark:text-secondary-400 text-sm leading-relaxed">{review.comment}</p>
                    </div>
                  ))}
                  {(!product.reviews || product.reviews.length === 0) && (
                    <p className="text-secondary-500 text-center py-8">No reviews yet. Be the first to review!</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
