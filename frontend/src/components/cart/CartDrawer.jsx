import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { FiX, FiTrash2, FiMinus, FiPlus, FiShoppingBag } from 'react-icons/fi';
import {
  selectCart, selectCartIsOpen, selectCartSubtotal,
  closeCart, updateCartItem, removeFromCart,
} from '../../store/slices/cartSlice';

const SHIPPING_THRESHOLD = 500;

export default function CartDrawer() {
  const dispatch = useDispatch();
  const cart = useSelector(selectCart);
  const isOpen = useSelector(selectCartIsOpen);
  const subtotal = useSelector(selectCartSubtotal);
  const discountAmount = cart?.discountAmount || 0;
  const shippingFree = subtotal - discountAmount >= SHIPPING_THRESHOLD;
  const shippingCost = shippingFree ? 0 : 49;
  const tax = Math.round((subtotal - discountAmount) * 0.18);
  const total = subtotal - discountAmount + shippingCost + tax;

  const activeItems = cart?.items?.filter((i) => !i.savedForLater) || [];

  return (
    <>
      {/* Overlay */}
      <div
        className={`overlay transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => dispatch(closeCart())}
        id="cart-overlay"
      />

      {/* Drawer */}
      <div
        className={`drawer w-full sm:w-96 flex flex-col ${isOpen ? 'drawer-open' : 'drawer-closed'}`}
        id="cart-drawer"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-secondary-100 dark:border-secondary-700">
          <div className="flex items-center gap-2">
            <FiShoppingBag className="text-primary-600 text-xl" />
            <h2 className="font-heading font-bold text-lg text-secondary-900 dark:text-white">
              My Cart
            </h2>
            {activeItems.length > 0 && (
              <span className="badge-primary">{activeItems.length}</span>
            )}
          </div>
          <button
            id="close-cart-btn"
            onClick={() => dispatch(closeCart())}
            className="p-2 rounded-xl text-secondary-500 hover:text-secondary-700 hover:bg-secondary-100 
                       dark:hover:bg-secondary-700 transition-all"
          >
            <FiX className="text-xl" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {activeItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-secondary-100 dark:bg-secondary-800 flex items-center justify-center mb-4">
                <FiShoppingBag className="text-secondary-400 text-3xl" />
              </div>
              <p className="font-semibold text-secondary-700 dark:text-secondary-300 text-lg">Your cart is empty</p>
              <p className="text-secondary-500 text-sm mt-1 mb-6">Looks like you haven't added anything yet.</p>
              <Link
                to="/products"
                id="continue-shopping-btn"
                className="btn-primary"
                onClick={() => dispatch(closeCart())}
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-secondary-100 dark:divide-secondary-700">
              {activeItems.map((item) => (
                <CartItem key={item._id} item={item} dispatch={dispatch} />
              ))}
            </div>
          )}
        </div>

        {/* Footer — only when items exist */}
        {activeItems.length > 0 && (
          <div className="border-t border-secondary-100 dark:border-secondary-700 p-4 space-y-3">
            {/* Free shipping progress */}
            {!shippingFree && (
              <div className="bg-primary-50 dark:bg-primary-900/20 rounded-xl p-3">
                <p className="text-xs text-primary-700 dark:text-primary-300 font-medium">
                  Add ₹{(SHIPPING_THRESHOLD - (subtotal - discountAmount)).toFixed(0)} more for FREE shipping!
                </p>
                <div className="mt-1.5 h-1.5 bg-primary-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-600 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(((subtotal - discountAmount) / SHIPPING_THRESHOLD) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Pricing */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-secondary-600 dark:text-secondary-400">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-₹{discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-secondary-600 dark:text-secondary-400">
                <span>Shipping</span>
                <span className={shippingFree ? 'text-green-600 font-medium' : ''}>
                  {shippingFree ? 'FREE' : `₹${shippingCost}`}
                </span>
              </div>
              <div className="flex justify-between text-secondary-600 dark:text-secondary-400">
                <span>Tax (18% GST)</span>
                <span>₹{tax}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-2 border-t border-secondary-100 dark:border-secondary-700">
                <span className="text-secondary-900 dark:text-white">Total</span>
                <span className="text-primary-600">₹{total.toFixed(2)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              id="checkout-btn"
              className="btn-primary w-full py-3 text-base"
              onClick={() => dispatch(closeCart())}
            >
              Proceed to Checkout
            </Link>
            <Link
              to="/cart"
              id="view-cart-btn"
              className="btn-secondary w-full text-center py-2.5"
              onClick={() => dispatch(closeCart())}
            >
              View Full Cart
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

function CartItem({ item, dispatch }) {
  const product = item.product;

  return (
    <div className="flex gap-3 p-4 hover:bg-secondary-50 dark:hover:bg-secondary-750 transition-colors">
      <img
        src={product?.images?.[0]?.url || 'https://via.placeholder.com/80'}
        alt={product?.name || item.name}
        className="w-16 h-16 object-cover rounded-xl shrink-0 bg-secondary-100"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-secondary-900 dark:text-white line-clamp-2 leading-tight">
          {product?.name}
        </p>
        <p className="text-primary-600 font-bold text-sm mt-0.5">₹{item.price}</p>
        {/* Quantity Controls */}
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={() => {
              if (item.quantity <= 1) {
                dispatch(removeFromCart(item._id));
              } else {
                dispatch(updateCartItem({ itemId: item._id, quantity: item.quantity - 1 }));
              }
            }}
            className="w-7 h-7 rounded-lg bg-secondary-100 dark:bg-secondary-700 flex items-center justify-center
                       hover:bg-secondary-200 dark:hover:bg-secondary-600 transition-colors"
          >
            <FiMinus className="text-xs" />
          </button>
          <span className="text-sm font-semibold w-5 text-center text-secondary-900 dark:text-white">
            {item.quantity}
          </span>
          <button
            onClick={() => dispatch(updateCartItem({ itemId: item._id, quantity: item.quantity + 1 }))}
            disabled={item.quantity >= (product?.stock || 99)}
            className="w-7 h-7 rounded-lg bg-secondary-100 dark:bg-secondary-700 flex items-center justify-center
                       hover:bg-secondary-200 dark:hover:bg-secondary-600 transition-colors disabled:opacity-40"
          >
            <FiPlus className="text-xs" />
          </button>
        </div>
      </div>
      <div className="flex flex-col items-end justify-between">
        <button
          onClick={() => dispatch(removeFromCart(item._id))}
          className="p-1.5 rounded-lg text-secondary-400 hover:text-red-500 hover:bg-red-50 
                     dark:hover:bg-red-900/20 transition-all"
        >
          <FiTrash2 className="text-sm" />
        </button>
        <p className="text-sm font-bold text-secondary-900 dark:text-white">
          ₹{(item.price * item.quantity).toFixed(0)}
        </p>
      </div>
    </div>
  );
}
