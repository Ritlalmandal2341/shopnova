import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiArrowRight, FiShield, FiTruck, FiRefreshCw, FiHeadphones, FiStar, FiZap } from 'react-icons/fi';
import { fetchFeaturedProducts, selectFeatured, selectProductsLoading } from '../store/slices/productSlice';
import ProductCard from '../components/product/ProductCard';
import { categoryService } from '../services';
import { useState } from 'react';

const features = [
  { icon: FiTruck, title: 'Free Shipping', desc: 'On orders above ₹500', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  { icon: FiRefreshCw, title: 'Easy Returns', desc: '30-day hassle-free returns', color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
  { icon: FiShield, title: 'Secure Payment', desc: '100% encrypted transactions', color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
  { icon: FiHeadphones, title: '24/7 Support', desc: 'Dedicated customer service', color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
];

const heroSlides = [
  {
    title: 'Discover Premium Products',
    subtitle: 'Shop the latest trends with unbeatable prices and lightning-fast delivery',
    cta: 'Shop Now',
    ctaLink: '/products',
    badge: 'New Season Sale',
    gradient: 'from-primary-900 via-primary-700 to-purple-700',
    image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600&auto=format',
  },
  {
    title: 'Up to 70% Off Electronics',
    subtitle: 'Best deals on smartphones, laptops, headphones and much more',
    cta: 'Grab Deals',
    ctaLink: '/products?category=electronics',
    badge: 'Limited Time',
    gradient: 'from-slate-900 via-slate-700 to-blue-800',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format',
  },
];

export default function HomePage() {
  const dispatch = useDispatch();
  const featured = useSelector(selectFeatured);
  const loading = useSelector(selectProductsLoading);
  const [categories, setCategories] = useState([]);
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    dispatch(fetchFeaturedProducts());
    categoryService.getCategories().then((res) => setCategories(res.data.categories));
  }, [dispatch]);

  // Auto-advance hero
  useEffect(() => {
    const timer = setInterval(() => setHeroIndex((i) => (i + 1) % heroSlides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = heroSlides[heroIndex];

  return (
    <div>
      {/* ===== HERO ===== */}
      <section
        id="hero"
        className={`relative min-h-[85vh] flex items-center bg-gradient-to-br ${slide.gradient} overflow-hidden transition-all duration-700`}
      >
        {/* BG Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-primary-400 rounded-full blur-3xl animate-pulse-slow delay-1000" />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-accent-400 rounded-full blur-3xl" />
        </div>

        <div className="container-app relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center py-20">
            {/* Text */}
            <div className="text-white animate-fade-in">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 text-sm font-medium mb-6 border border-white/20">
                <FiZap className="text-accent-400" />
                {slide.badge}
              </span>
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-black leading-tight mb-6">
                {slide.title}
              </h1>
              <p className="text-lg text-white/80 mb-8 leading-relaxed max-w-md">
                {slide.subtitle}
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to={slide.ctaLink}
                  id="hero-cta"
                  className="btn bg-white text-primary-700 hover:bg-primary-50 btn-lg shadow-xl hover:shadow-2xl"
                >
                  {slide.cta} <FiArrowRight />
                </Link>
                <Link
                  to="/products?isFeatured=true"
                  className="btn border-2 border-white/40 text-white hover:bg-white/15 btn-lg"
                >
                  View Deals
                </Link>
              </div>
              {/* Stats */}
              <div className="flex items-center gap-8 mt-10">
                {[
                  { value: '50K+', label: 'Happy Customers' },
                  { value: '10K+', label: 'Products' },
                  { value: '4.9★', label: 'Average Rating' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="text-2xl font-bold text-white">{stat.value}</p>
                    <p className="text-white/60 text-xs">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Image */}
            <div className="hidden lg:flex justify-center animate-slide-up">
              <div className="relative">
                <div className="absolute inset-0 bg-white/10 rounded-3xl blur-2xl" />
                <img
                  src={slide.image}
                  alt="Hero"
                  className="relative w-full max-w-sm rounded-3xl object-cover aspect-square shadow-2xl border border-white/20"
                />
                {/* Floating badge */}
                <div className="absolute -bottom-4 -left-4 glass rounded-2xl px-4 py-3 shadow-xl">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <p className="text-white text-sm font-semibold">1,200+ sold today</p>
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 glass rounded-2xl px-4 py-3 shadow-xl">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <FiStar key={i} className="text-accent-400 fill-current text-xs" />
                    ))}
                    <span className="text-white text-sm font-semibold ml-1">4.9</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Dots */}
          <div className="flex justify-center gap-2 pb-8">
            {heroSlides.map((_, i) => (
              <button
                key={i}
                onClick={() => setHeroIndex(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === heroIndex ? 'w-8 bg-white' : 'w-1.5 bg-white/40'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="py-10 bg-white dark:bg-secondary-900">
        <div className="container-app">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {features.map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="flex items-center gap-3 p-4 rounded-2xl border border-secondary-100 dark:border-secondary-700 hover:shadow-card transition-all">
                <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                  <Icon className={`${color} text-xl`} />
                </div>
                <div>
                  <p className="font-semibold text-sm text-secondary-900 dark:text-white">{title}</p>
                  <p className="text-xs text-secondary-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section id="categories" className="section bg-secondary-50 dark:bg-secondary-950">
        <div className="container-app">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="page-title">Shop by Category</h2>
              <p className="page-subtitle">Explore our curated collections</p>
            </div>
            <Link to="/categories" className="btn-outline hidden md:flex">
              View All <FiArrowRight />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.length > 0
              ? categories.slice(0, 5).map((cat) => (
                  <Link
                    key={cat._id}
                    to={`/products?category=${cat._id}`}
                    id={`category-${cat.slug}`}
                    className="card-hover text-center p-6 group"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/40 transition-colors">
                      <span className="text-2xl">🛍️</span>
                    </div>
                    <p className="font-semibold text-sm text-secondary-900 dark:text-white">{cat.name}</p>
                    <p className="text-xs text-secondary-500 mt-0.5">{cat.productCount} items</p>
                  </Link>
                ))
              : [...Array(5)].map((_, i) => (
                  <div key={i} className="card p-6 text-center">
                    <div className="skeleton w-14 h-14 rounded-2xl mx-auto mb-3" />
                    <div className="skeleton h-4 w-20 mx-auto rounded" />
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED PRODUCTS ===== */}
      <section id="featured-products" className="section">
        <div className="container-app">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="page-title">Featured Products</h2>
              <p className="page-subtitle">Handpicked premium selections just for you</p>
            </div>
            <Link to="/products?isFeatured=true" className="btn-outline hidden md:flex">
              View All <FiArrowRight />
            </Link>
          </div>
          {loading ? (
            <div className="product-grid">
              {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : (
            <div className="product-grid">
              {featured.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===== PROMO BANNER ===== */}
      <section className="section bg-secondary-50 dark:bg-secondary-950">
        <div className="container-app">
          <div className="rounded-3xl bg-gradient-to-br from-accent-500 via-accent-600 to-orange-600 p-10 md:p-16 text-center text-white overflow-hidden relative">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            </div>
            <div className="relative">
              <span className="inline-block px-4 py-1.5 rounded-full bg-white/20 text-sm font-semibold mb-4">
                ⚡ Flash Sale Ends in 24hrs
              </span>
              <h2 className="font-heading text-3xl md:text-5xl font-black mb-4">
                Get 40% OFF Your First Order
              </h2>
              <p className="text-white/80 text-lg mb-8 max-w-md mx-auto">
                Use code <strong>NOVA40</strong> at checkout. Limited time, don't miss it!
              </p>
              <Link to="/register" id="promo-cta" className="btn bg-white text-accent-700 hover:bg-accent-50 btn-lg shadow-xl">
                Claim Offer <FiArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section id="testimonials" className="section">
        <div className="container-app">
          <div className="text-center mb-10">
            <h2 className="page-title">What Our Customers Say</h2>
            <p className="page-subtitle">Loved by 50,000+ shoppers</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: 'Priya S.', rating: 5, text: 'Amazing quality products! Got my headphones in 2 days with perfect packaging. Will definitely order again.', avatar: '👩' },
              { name: 'Rahul M.', rating: 5, text: 'The checkout process is super smooth and customer support resolved my query in minutes. Highly recommend!', avatar: '👨' },
              { name: 'Ananya K.', rating: 4, text: 'Great variety of products at competitive prices. The wishlist feature is very convenient. Love shopping here!', avatar: '🧑' },
            ].map((review, i) => (
              <div key={i} className="card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-xl">
                    {review.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-secondary-900 dark:text-white text-sm">{review.name}</p>
                    <div className="flex items-center">
                      {[...Array(review.rating)].map((_, i) => (
                        <FiStar key={i} className="text-accent-500 fill-current text-xs" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-secondary-600 dark:text-secondary-400 text-sm leading-relaxed">
                  "{review.text}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-square" />
      <div className="p-3 space-y-2">
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-5 w-20 rounded mt-2" />
      </div>
    </div>
  );
}
