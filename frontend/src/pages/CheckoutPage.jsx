import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FiMapPin, FiCreditCard, FiCheckCircle, FiArrowRight, FiArrowLeft, FiLoader } from 'react-icons/fi';
import { selectCart, selectCartSubtotal, clearCart } from '../store/slices/cartSlice';
import { selectUser } from '../store/slices/authSlice';
import { orderService } from '../services';
import toast from 'react-hot-toast';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import StripeCheckoutForm from '../components/StripeCheckoutForm';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_placeholder');

const STEPS = ['Shipping', 'Payment', 'Review', 'Confirmation'];

export default function CheckoutPage() {
  const cart = useSelector(selectCart);
  const subtotal = useSelector(selectCartSubtotal);
  const user = useSelector(selectUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [placing, setPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [showStripe, setShowStripe] = useState(false);

  const discountAmount = cart?.discountAmount || 0;
  const shippingFree = subtotal - discountAmount >= 500;
  const shippingCost = shippingFree ? 0 : 49;
  const tax = Math.round((subtotal - discountAmount) * 0.18);
  const total = subtotal - discountAmount + shippingCost + tax;

  const defaultAddress = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const [shippingData, setShippingData] = useState({
    name: user?.name || '',
    street: defaultAddress?.street || '',
    city: defaultAddress?.city || '',
    state: defaultAddress?.state || '',
    country: defaultAddress?.country || 'India',
    zip: defaultAddress?.zip || '',
    phone: user?.phone || '',
  });

  const [paymentMethod, setPaymentMethod] = useState('cod');

  const activeItems = cart?.items?.filter((i) => !i.savedForLater) || [];

  if (!cart || activeItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl font-bold text-secondary-700 dark:text-secondary-300 mb-4">Your cart is empty</p>
          <button onClick={() => navigate('/products')} className="btn-primary">Shop Now</button>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      const res = await orderService.createOrder({
        shippingAddress: shippingData,
        paymentMethod,
      });
      setPlacedOrder(res.data.order);
      
      if (paymentMethod === 'stripe') {
        setShowStripe(true);
      } else {
        dispatch(clearCart());
        setStep(3);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 py-8">
      <div className="container-app max-w-5xl">
        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 md:gap-6 mb-10">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2 md:gap-4">
              <div className={`flex items-center gap-2 ${i <= step ? 'text-primary-600' : 'text-secondary-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  i < step ? 'bg-primary-600 text-white' :
                  i === step ? 'bg-primary-600 text-white shadow-glow' :
                  'bg-secondary-200 dark:bg-secondary-700 text-secondary-500'
                }`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className="hidden md:block text-sm font-semibold">{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`w-8 md:w-16 h-0.5 transition-all ${i < step ? 'bg-primary-600' : 'bg-secondary-200 dark:bg-secondary-700'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left — Steps */}
          <div className="lg:col-span-2">
            {/* STEP 0 — Shipping */}
            {step === 0 && (
              <div className="card p-6 animate-fade-in">
                <h2 className="text-xl font-bold text-secondary-900 dark:text-white mb-6 flex items-center gap-2">
                  <FiMapPin className="text-primary-600" /> Shipping Address
                </h2>
                {/* Saved Addresses */}
                {user?.addresses?.length > 0 && (
                  <div className="mb-6">
                    <p className="text-sm font-semibold text-secondary-700 dark:text-secondary-300 mb-3">Saved Addresses</p>
                    <div className="space-y-2">
                      {user.addresses.map((addr) => (
                        <button
                          key={addr._id}
                          onClick={() => setShippingData({ ...addr })}
                          className="w-full text-left p-4 rounded-xl border-2 border-secondary-200 dark:border-secondary-700 hover:border-primary-400 transition-all"
                        >
                          <p className="font-medium text-sm text-secondary-900 dark:text-white">{addr.name}</p>
                          <p className="text-secondary-500 text-sm">{addr.street}, {addr.city} - {addr.zip}</p>
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-secondary-400 mt-3 mb-4">Or enter a new address:</p>
                  </div>
                )}
                <div className="grid md:grid-cols-2 gap-4">
                  {Object.entries({
                    name: 'Full Name',
                    phone: 'Phone',
                    street: 'Street Address',
                    city: 'City',
                    state: 'State',
                    zip: 'PIN Code',
                    country: 'Country',
                  }).map(([key, label]) => (
                    <div key={key} className={key === 'street' || key === 'country' ? 'md:col-span-2' : ''}>
                      <label className="label">{label}</label>
                      <input
                        type="text"
                        value={shippingData[key]}
                        onChange={(e) => setShippingData((d) => ({ ...d, [key]: e.target.value }))}
                        className="input"
                        placeholder={label}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-end mt-6">
                  <button onClick={() => setStep(1)} className="btn-primary py-3 px-8">
                    Continue to Payment <FiArrowRight />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 1 — Payment */}
            {step === 1 && (
              <div className="card p-6 animate-fade-in">
                <h2 className="text-xl font-bold text-secondary-900 dark:text-white mb-6 flex items-center gap-2">
                  <FiCreditCard className="text-primary-600" /> Payment Method
                </h2>
                <div className="space-y-3">
                  {[
                    { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when your order arrives', icon: '💵' },
                    { id: 'stripe', label: 'Credit / Debit Card', desc: 'Secure payment via Stripe', icon: '💳' },
                    { id: 'razorpay', label: 'UPI / Net Banking', desc: 'Pay via Razorpay', icon: '📱' },
                  ].map(({ id, label, desc, icon }) => (
                    <label
                      key={id}
                      htmlFor={`pm-${id}`}
                      className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        paymentMethod === id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-300'
                      }`}
                    >
                      <input
                        type="radio"
                        id={`pm-${id}`}
                        name="paymentMethod"
                        value={id}
                        checked={paymentMethod === id}
                        onChange={() => setPaymentMethod(id)}
                        className="text-primary-600"
                      />
                      <span className="text-2xl">{icon}</span>
                      <div>
                        <p className="font-semibold text-secondary-900 dark:text-white">{label}</p>
                        <p className="text-secondary-500 text-sm">{desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
                <div className="flex justify-between mt-6">
                  <button onClick={() => setStep(0)} className="btn-ghost">
                    <FiArrowLeft /> Back
                  </button>
                  <button onClick={() => setStep(2)} className="btn-primary py-3 px-8">
                    Review Order <FiArrowRight />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 — Review */}
            {step === 2 && (
              <div className="card p-6 animate-fade-in">
                <h2 className="text-xl font-bold text-secondary-900 dark:text-white mb-6">Review Your Order</h2>
                {/* Items */}
                <div className="space-y-3 mb-6">
                  {activeItems.map((item) => (
                    <div key={item._id} className="flex gap-3 items-center">
                      <img src={item.product?.images?.[0]?.url} alt={item.product?.name} className="w-14 h-14 rounded-xl object-cover bg-secondary-100" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-secondary-900 dark:text-white line-clamp-1">{item.product?.name}</p>
                        <p className="text-xs text-secondary-500">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-bold text-secondary-900 dark:text-white">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                    </div>
                  ))}
                </div>

                {/* Shipping Info */}
                <div className="p-4 bg-secondary-50 dark:bg-secondary-800 rounded-xl mb-4">
                  <p className="text-xs font-semibold text-secondary-500 mb-1">DELIVERING TO</p>
                  <p className="text-sm font-medium text-secondary-900 dark:text-white">{shippingData.name}</p>
                  <p className="text-sm text-secondary-500">{shippingData.street}, {shippingData.city} - {shippingData.zip}</p>
                  <p className="text-sm text-secondary-500">{shippingData.phone}</p>
                </div>

                <div className="p-4 bg-secondary-50 dark:bg-secondary-800 rounded-xl mb-6">
                  <p className="text-xs font-semibold text-secondary-500 mb-1">PAYMENT</p>
                  <p className="text-sm font-medium text-secondary-900 dark:text-white">
                    {paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod === 'stripe' ? 'Credit/Debit Card' : 'UPI / Net Banking'}
                  </p>
                </div>

                <div className="flex justify-between">
                  <button onClick={() => setStep(1)} className="btn-ghost">
                    <FiArrowLeft /> Back
                  </button>
                  <button onClick={handlePlaceOrder} disabled={placing || showStripe} className="btn-primary py-3 px-8">
                    {placing ? (
                      <span className="flex items-center gap-2">
                        <FiLoader className="animate-spin" /> Placing Order...
                      </span>
                    ) : 'Place Order →'}
                  </button>
                </div>
                
                {/* Stripe Checkout Overlay */}
                {showStripe && placedOrder && (
                  <div className="mt-8">
                    <Elements stripe={stripePromise}>
                      <StripeCheckoutForm 
                        amount={total} 
                        onSuccess={(paymentIntent) => {
                          orderService.confirmPayment(placedOrder._id, { paymentResult: paymentIntent })
                            .then(() => {
                               dispatch(clearCart());
                               setShowStripe(false);
                               setStep(3);
                            });
                        }}
                        onCancel={() => {
                          setShowStripe(false);
                          toast.error('Payment cancelled. You can complete it from your Orders page later.');
                          dispatch(clearCart());
                          setStep(3);
                        }}
                      />
                    </Elements>
                  </div>
                )}
              </div>
            )}

            {/* STEP 3 — Confirmation */}
            {step === 3 && placedOrder && (
              <div className="card p-10 text-center animate-scale-in">
                <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
                  <FiCheckCircle className="text-green-500 text-4xl" />
                </div>
                <h2 className="text-2xl font-heading font-bold text-secondary-900 dark:text-white mb-2">Order Placed!</h2>
                <p className="text-secondary-500 mb-2">Thank you for shopping with ShopNova 🎉</p>
                <p className="font-bold text-primary-600 text-lg mb-6">{placedOrder.orderNumber}</p>
                <p className="text-sm text-secondary-500 mb-8">
                  You'll receive a confirmation email at <strong>{user?.email}</strong>
                </p>
                <div className="flex justify-center gap-4">
                  <button onClick={() => navigate(`/orders/${placedOrder._id}`)} className="btn-primary">
                    Track Order
                  </button>
                  <button onClick={() => navigate('/products')} className="btn-secondary">
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right — Order Summary */}
          <div>
            <div className="card p-5 sticky top-24">
              <h3 className="font-bold text-secondary-900 dark:text-white mb-4">Order Summary</h3>
              <div className="space-y-2.5 text-sm mb-4">
                <div className="flex justify-between text-secondary-600 dark:text-secondary-400">
                  <span>Items ({activeItems.length})</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between text-secondary-600 dark:text-secondary-400">
                  <span>Shipping</span>
                  <span className={shippingFree ? 'text-green-600' : ''}>{shippingFree ? 'FREE' : `₹${shippingCost}`}</span>
                </div>
                <div className="flex justify-between text-secondary-600 dark:text-secondary-400">
                  <span>Tax (18%)</span>
                  <span>₹{tax}</span>
                </div>
                <div className="flex justify-between font-bold text-base pt-3 border-t border-secondary-100 dark:border-secondary-700">
                  <span className="text-secondary-900 dark:text-white">Total</span>
                  <span className="text-primary-600">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="text-xs text-secondary-500 space-y-1">
                <p>🔒 Secured by SSL encryption</p>
                <p>📦 Estimated delivery: 3-7 business days</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
