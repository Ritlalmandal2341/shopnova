import { Link } from 'react-router-dom';
import { FiShoppingCart, FiFacebook, FiTwitter, FiInstagram, FiYoutube, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const footerLinks = {
  Shop: [
    { label: 'All Products', to: '/products' },
    { label: 'Categories', to: '/categories' },
    { label: 'Featured', to: '/products?isFeatured=true' },
    { label: 'New Arrivals', to: '/products?sort=-createdAt' },
    { label: 'Best Sellers', to: '/products?sort=-sold' },
  ],
  Account: [
    { label: 'My Profile', to: '/dashboard' },
    { label: 'My Orders', to: '/orders' },
    { label: 'Wishlist', to: '/wishlist' },
    { label: 'Cart', to: '/cart' },
    { label: 'Address Book', to: '/dashboard/addresses' },
  ],
  Support: [
    { label: 'Help Center', to: '/help' },
    { label: 'Track Order', to: '/orders' },
    { label: 'Return Policy', to: '/returns' },
    { label: 'Shipping Info', to: '/shipping' },
    { label: 'Contact Us', to: '/contact' },
  ],
  Legal: [
    { label: 'Privacy Policy', to: '/privacy' },
    { label: 'Terms of Service', to: '/terms' },
    { label: 'Cookie Policy', to: '/cookies' },
  ],
};

const socialLinks = [
  { Icon: FiFacebook, href: '#', label: 'Facebook' },
  { Icon: FiTwitter, href: '#', label: 'Twitter' },
  { Icon: FiInstagram, href: '#', label: 'Instagram' },
  { Icon: FiYoutube, href: '#', label: 'YouTube' },
];

export default function Footer() {
  return (
    <footer className="bg-secondary-900 dark:bg-black text-secondary-300 mt-20">
      {/* Newsletter Strip */}
      <div className="bg-primary-600">
        <div className="container-app py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-white text-xl font-heading font-bold">Get exclusive deals in your inbox</h3>
              <p className="text-primary-200 text-sm mt-1">Subscribe to our newsletter for offers & updates</p>
            </div>
            <form className="flex gap-3 w-full md:w-auto" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 md:w-72 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 
                           text-white placeholder-primary-200 focus:outline-none focus:ring-2 
                           focus:ring-white/50 text-sm"
              />
              <button type="submit" className="btn bg-white text-primary-700 hover:bg-primary-50 font-semibold px-5">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container-app py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center">
                <FiShoppingCart className="text-white" />
              </div>
              <span className="font-heading text-xl font-bold text-white">
                Shop<span className="text-primary-400">Nova</span>
              </span>
            </Link>
            <p className="text-secondary-400 text-sm leading-relaxed max-w-xs">
              Your premier destination for quality products, unbeatable prices, and exceptional shopping experience.
            </p>
            <div className="mt-6 space-y-2">
              <div className="flex items-center gap-3 text-sm text-secondary-400">
                <FiMail className="text-primary-400 shrink-0" />
                <span>support@shopnova.com</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-secondary-400">
                <FiPhone className="text-primary-400 shrink-0" />
                <span>+91 1800-SHOPNOVA</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-secondary-400">
                <FiMapPin className="text-primary-400 shrink-0" />
                <span>Mumbai, Maharashtra, India</span>
              </div>
            </div>
            {/* Socials */}
            <div className="flex gap-3 mt-6">
              {socialLinks.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-xl bg-secondary-800 hover:bg-primary-600 flex items-center justify-center
                             text-secondary-400 hover:text-white transition-all duration-200"
                >
                  <Icon className="text-base" />
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-white font-semibold text-sm mb-4">{title}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-secondary-400 hover:text-primary-400 text-sm transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-secondary-800">
        <div className="container-app py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-secondary-500 text-sm">
            © {new Date().getFullYear()} ShopNova. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-sm text-secondary-500">
            <span>Made with ❤️ in India</span>
            <span>•</span>
            <span>Secure & Encrypted 🔒</span>
          </div>
          <div className="flex items-center gap-2">
            {['VISA', 'MC', 'UPI', 'STRIPE'].map((pm) => (
              <span key={pm} className="px-2 py-1 bg-secondary-800 text-secondary-400 text-xs rounded-lg font-mono">
                {pm}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
