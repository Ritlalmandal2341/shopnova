import { useState, useEffect } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { FiLock, FiCheckCircle, FiLoader } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { orderService } from '../services';

export default function StripeCheckoutForm({ amount, onSuccess, onCancel }) {
  const stripe = useStripe();
  const elements = useElements();
  
  const [loading, setLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState('');

  useEffect(() => {
    // Fetch client secret immediately
    orderService.createStripeIntent({ amount }).then((res) => {
      setClientSecret(res.data.clientSecret);
    }).catch((err) => {
      toast.error('Failed to initialize payment gateway');
    });
  }, [amount]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || !clientSecret) return;

    setLoading(true);
    
    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        }
      });

      if (error) {
        toast.error(error.message);
        setLoading(false);
      } else if (paymentIntent.status === 'succeeded') {
        toast.success('Payment successful!');
        onSuccess(paymentIntent);
      }
    } catch (err) {
      toast.error('An unexpected error occurred.');
      setLoading(false);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': { color: '#aab7c4' },
      },
      invalid: {
        color: '#9e2146',
      },
    },
  };

  return (
    <form onSubmit={handleSubmit} className="card p-6 border-2 border-primary-500 animate-scale-in">
      <h3 className="text-lg font-bold text-secondary-900 dark:text-white mb-4 flex items-center gap-2">
        <FiLock className="text-primary-600" /> Secure Card Payment
      </h3>
      <p className="text-sm text-secondary-500 mb-6">Amount to pay: <strong className="text-secondary-900 dark:text-white">₹{amount.toLocaleString('en-IN')}</strong></p>
      
      <div className="p-4 border border-secondary-200 dark:border-secondary-700 rounded-xl bg-white dark:bg-secondary-900 mb-6">
        <CardElement options={cardElementOptions} />
      </div>

      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="btn-ghost" disabled={loading}>
          Cancel
        </button>
        <button 
          type="submit" 
          className="btn-primary px-8" 
          disabled={!stripe || !clientSecret || loading}
        >
          {loading ? (
            <span className="flex items-center gap-2"><FiLoader className="animate-spin" /> Processing...</span>
          ) : (
            <span className="flex items-center gap-2"><FiCheckCircle /> Pay ₹{amount.toLocaleString('en-IN')}</span>
          )}
        </button>
      </div>
    </form>
  );
}
