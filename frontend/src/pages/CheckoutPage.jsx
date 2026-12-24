import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Truck, CakeSlice } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Container } from '../components/ui/Container';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Button } from '../components/ui/Button';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

const PAYMENT_OPTIONS = [
  {
    id: 'upi',
    title: 'UPI (Demo)',
    subtitle: 'Simulated UPI ID or demo QR payment — no real transfer.',
    badge: 'DEMO',
  },
  {
    id: 'credit_card',
    title: 'Credit Card (Demo)',
    subtitle: 'Simulated card checkout — no real card is charged or stored.',
    badge: 'DEMO',
  },
  {
    id: 'debit_card',
    title: 'Debit Card (Demo)',
    subtitle: 'Simulated debit card flow — for educational demonstration only.',
    badge: 'DEMO',
  },
  {
    id: 'net_banking',
    title: 'Net Banking (Demo)',
    subtitle: 'Simulated bank selection — no real banking credentials used.',
    badge: 'DEMO',
  },
  {
    id: 'cod',
    title: 'Cash on Delivery',
    subtitle: 'Pay in cash when your freshly baked order arrives.',
    badge: null,
  },
];

export function CheckoutPage() {
  const { user } = useAuth();
  const { cart, loading: cartLoading, refreshCart } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
  });
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setAddress((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validateForm = () => {
    const trimmed = {
      fullName: address.fullName.trim(),
      phone: address.phone.trim(),
      street: address.street.trim(),
      city: address.city.trim(),
      state: address.state.trim(),
      postalCode: address.postalCode.trim(),
    };

    if (
      !trimmed.fullName ||
      !trimmed.phone ||
      !trimmed.street ||
      !trimmed.city ||
      !trimmed.state ||
      !trimmed.postalCode
    ) {
      return { error: 'Please complete all delivery address fields.' };
    }

    if (!PHONE_REGEX.test(trimmed.phone)) {
      return { error: 'Please enter a valid contact phone number.' };
    }

    return { data: trimmed };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setError('');
    const validation = validateForm();
    if (validation.error) {
      setError(validation.error);
      return;
    }

    if (paymentMethod !== 'cod') {
      navigate('/checkout/payment', {
        state: {
          deliveryAddress: validation.data,
          paymentMethod,
        },
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await apiClient.post('/orders', {
        deliveryAddress: validation.data,
        paymentMethod: 'cod',
      });

      await refreshCart();
      navigate(`/orders/${data.order._id}/confirmation`, {
        replace: true,
        state: { order: data.order },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <section className="bg-sky-horizon min-h-[75vh] py-14 sm:py-20">
        <Container>
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-sm font-medium text-sky-700 hover:text-sky-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Bag</span>
          </Link>

          <div className="mt-6">
            <SectionHeader
              eyebrow="Order Placement"
              title="Checkout"
              subtitle="Confirm your delivery details and choose a payment option. All totals are verified by the SkyCakes server."
            />
          </div>

          {cartLoading ? (
            <div className="mt-10 h-64 animate-pulse border border-sky-900/10 bg-white/70" />
          ) : cart.items.length === 0 ? (
            <div className="mt-10 border border-dashed border-sky-900/20 bg-white/75 px-6 py-16 text-center">
              <CakeSlice className="mx-auto h-10 w-10 text-sky-900/35" strokeWidth={1.3} />
              <h2 className="mt-4 font-display text-3xl font-medium text-sky-900">
                Your bag is empty
              </h2>
              <p className="mt-2 text-sm text-sky-900/65">
                Add cakes to your shopping bag before proceeding to checkout.
              </p>
              <Link to="/shop" className="mt-6 inline-block">
                <Button variant="primary">Browse Catalogue</Button>
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start"
            >
              {/* Delivery Address & Payment Selection */}
              <div className="space-y-8 lg:col-span-7">
                {error && (
                  <div
                    role="alert"
                    className="border border-blush-400/40 bg-blush-100/85 px-4 py-3 text-sm text-sky-900"
                  >
                    {error}
                  </div>
                )}

                <div className="border border-sky-900/10 bg-white/85 p-6 shadow-soft sm:p-8">
                  <div className="flex items-center gap-3 border-b border-sky-900/10 pb-4">
                    <Truck className="h-5 w-5 text-sky-700" strokeWidth={1.6} />
                    <h2 className="font-display text-2xl font-medium text-sky-900">
                      Delivery Address
                    </h2>
                  </div>

                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="checkout-fullName"
                        className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                      >
                        Full Name
                      </label>
                      <input
                        id="checkout-fullName"
                        type="text"
                        required
                        value={address.fullName}
                        onChange={handleChange('fullName')}
                        className="mt-2 w-full border border-sky-900/15 bg-cloud-50 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                        placeholder="Recipient full name"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-phone"
                        className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                      >
                        Phone Number
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        required
                        value={address.phone}
                        onChange={handleChange('phone')}
                        className="mt-2 w-full border border-sky-900/15 bg-cloud-50 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                        placeholder="+1 555 014 8920"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="checkout-street"
                        className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                      >
                        Street Address
                      </label>
                      <input
                        id="checkout-street"
                        type="text"
                        required
                        value={address.street}
                        onChange={handleChange('street')}
                        className="mt-2 w-full border border-sky-900/15 bg-cloud-50 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                        placeholder="Street, apartment, or suite"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-city"
                        className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                      >
                        City
                      </label>
                      <input
                        id="checkout-city"
                        type="text"
                        required
                        value={address.city}
                        onChange={handleChange('city')}
                        className="mt-2 w-full border border-sky-900/15 bg-cloud-50 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-state"
                        className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                      >
                        State / Province
                      </label>
                      <input
                        id="checkout-state"
                        type="text"
                        required
                        value={address.state}
                        onChange={handleChange('state')}
                        className="mt-2 w-full border border-sky-900/15 bg-cloud-50 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-postalCode"
                        className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                      >
                        Postal Code
                      </label>
                      <input
                        id="checkout-postalCode"
                        type="text"
                        required
                        value={address.postalCode}
                        onChange={handleChange('postalCode')}
                        className="mt-2 w-full border border-sky-900/15 bg-cloud-50 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Method Selection */}
                <div className="border border-sky-900/10 bg-white/85 p-6 shadow-soft sm:p-8">
                  <div className="flex items-center gap-3 border-b border-sky-900/10 pb-4">
                    <ShieldCheck className="h-5 w-5 text-sky-700" strokeWidth={1.6} />
                    <h2 className="font-display text-2xl font-medium text-sky-900">
                      Payment Method
                    </h2>
                  </div>

                  <p className="mt-4 border border-gold-400/35 bg-cloud-100/70 px-3.5 py-2.5 text-xs leading-relaxed text-sky-900/80">
                    Online payment options below are in <strong>DEMO</strong> mode for
                    educational demonstration. No real payment gateway is integrated.
                  </p>

                  <div className="mt-5 space-y-3">
                    {PAYMENT_OPTIONS.map((option) => {
                      const selected = paymentMethod === option.id;
                      return (
                        <label
                          key={option.id}
                          className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
                            selected
                              ? 'border-sky-700 bg-sky-50/75'
                              : 'border-sky-900/12 bg-cloud-50/50 hover:border-sky-700/40'
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={option.id}
                            checked={selected}
                            onChange={() => setPaymentMethod(option.id)}
                            className="mt-1 accent-sky-700"
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-sky-900">
                                {option.title}
                              </span>
                              {option.badge && (
                                <span className="border border-sky-300 bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-sky-800">
                                  {option.badge}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-sky-900/65">{option.subtitle}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <aside className="border border-sky-900/10 bg-white/85 p-6 shadow-cloud lg:col-span-5 sm:p-8">
                <h2 className="font-display text-2xl font-medium text-sky-900">
                  Order Summary
                </h2>

                <ul className="mt-5 divide-y divide-sky-900/10 border-y border-sky-900/10">
                  {cart.items.map(({ product, quantity, subtotal }) => (
                    <li
                      key={product.id}
                      className="flex items-center justify-between gap-4 py-3.5 text-sm"
                    >
                      <div>
                        <p className="font-medium text-sky-900">{product.name}</p>
                        <p className="text-xs text-sky-900/60">
                          Qty {quantity} &times; ${Number(product.price).toFixed(2)}
                        </p>
                      </div>
                      <span className="font-semibold text-sky-900">
                        ${Number(subtotal).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-5 space-y-2.5 text-sm">
                  <div className="flex justify-between text-sky-900/70">
                    <dt>Total Items</dt>
                    <dd>{cart.itemCount}</dd>
                  </div>
                  <div className="flex justify-between text-lg font-semibold text-sky-900">
                    <dt>Order Total</dt>
                    <dd>${Number(cart.totalAmount).toFixed(2)}</dd>
                  </div>
                </dl>

                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="mt-7 w-full"
                >
                  {submitting
                    ? 'Placing Order...'
                    : paymentMethod === 'cod'
                      ? 'Place COD Order'
                      : 'Continue to Payment'}
                </Button>
              </aside>
            </form>
          )}
        </Container>
      </section>
    </Layout>
  );
}
