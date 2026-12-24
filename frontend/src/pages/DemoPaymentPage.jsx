import { useState, useRef } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Landmark,
  Loader2,
  QrCode,
  RotateCcw,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Container } from '../components/ui/Container';
import { Button } from '../components/ui/Button';
import { apiClient } from '../api/client';
import { useCart } from '../context/CartContext';
import { formatPaymentMethod } from '../utils/paymentDisplay';

const SAMPLE_BANKS = [
  'SkyBank Demo',
  'CloudTrust Bank Demo',
  'Horizon National Demo',
  'Artisan Savings Demo',
];

const UPI_REGEX = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;
const EXPIRY_REGEX = /^(0[1-9]|1[0-2])\/\d{2}$/;

export function DemoPaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cart, refreshCart } = useCart();

  const deliveryAddress = location.state?.deliveryAddress;
  const paymentMethod = location.state?.paymentMethod;

  const [status, setStatus] = useState('idle'); // 'idle' | 'processing' | 'failed'
  const [errorMessage, setErrorMessage] = useState('');
  const submitLockRef = useRef(false);

  // Local-only demo form fields (never logged or sent to MongoDB)
  const [upiId, setUpiId] = useState('demo.user@skybank');
  const [cardHolder, setCardHolder] = useState('Demo Customer');
  const [cardNumber, setCardNumber] = useState('4111 1111 1111 1111');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('123');
  const [selectedBank, setSelectedBank] = useState(SAMPLE_BANKS[0]);

  if (!deliveryAddress || !paymentMethod || paymentMethod === 'cod') {
    return <Navigate to="/checkout" replace />;
  }

  if (cart.items.length === 0 && status === 'idle') {
    return <Navigate to="/cart" replace />;
  }

  const validateMethodInputs = () => {
    if (paymentMethod === 'upi') {
      if (!UPI_REGEX.test(upiId.trim())) {
        return 'Enter a sample UPI ID (for example: demo.user@skybank).';
      }
    }

    if (paymentMethod === 'credit_card' || paymentMethod === 'debit_card') {
      const digitsOnly = cardNumber.replace(/\s+/g, '');
      if (cardHolder.trim().length < 2) {
        return 'Enter a demo cardholder name.';
      }
      if (!/^\d{13,19}$/.test(digitsOnly)) {
        return 'Enter a valid 13–19 digit demo card number.';
      }
      if (!EXPIRY_REGEX.test(cardExpiry.trim())) {
        return 'Enter a valid expiry date in MM/YY format.';
      }
      if (!/^\d{3,4}$/.test(cardCvv.trim())) {
        return 'Enter a 3 or 4 digit demo CVV.';
      }
    }

    if (paymentMethod === 'net_banking' && !selectedBank) {
      return 'Select a sample demo bank to continue.';
    }

    return null;
  };

  const runDemoSimulation = async (outcome) => {
    if (submitLockRef.current || status === 'processing') return;

    setErrorMessage('');
    const inputError = validateMethodInputs();
    if (inputError) {
      setErrorMessage(inputError);
      return;
    }

    submitLockRef.current = true;
    setStatus('processing');

    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));

      if (outcome === 'failed') {
        setStatus('failed');
        setErrorMessage(
          'Demo Payment — Failed: Simulated bank authorization declined. Your cart has been preserved.'
        );
        return;
      }

      const { data } = await apiClient.post('/orders', {
        deliveryAddress,
        paymentMethod,
        demoPaymentOutcome: 'success',
      });

      await refreshCart();
      navigate(`/orders/${data.order._id}/confirmation`, {
        replace: true,
        state: { order: data.order },
      });
    } catch (err) {
      setStatus('failed');
      setErrorMessage(err.message);
    } finally {
      submitLockRef.current = false;
    }
  };

  return (
    <Layout>
      <section className="bg-sky-horizon min-h-[80vh] py-14 sm:py-20">
        <Container>
          <div className="mx-auto max-w-4xl space-y-6">
            {/* Prominent Educational Demo Notice */}
            <div
              role="note"
              className="liquid-glass flex items-start gap-3.5 border-l-4 border-l-gold-400 p-5"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
              <p className="text-xs leading-relaxed text-sky-900 sm:text-sm">
                <strong>Demo Payment Mode:</strong> This payment system is created for
                educational purposes. No real payment gateway is integrated. No actual money
                will be deducted, and no real transaction will take place.
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              {/* Main Payment Interface */}
              <div className="liquid-glass p-6 sm:p-8 lg:col-span-7">
                <div className="flex items-center justify-between border-b border-sky-900/10 pb-5">
                  <div className="flex items-center gap-3">
                    <img
                      src="/Firefly.png"
                      alt="SkyCakes logo"
                      className="h-10 w-10 object-contain"
                    />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-700">
                        Simulated Checkout
                      </p>
                      <h1 className="font-display text-2xl font-medium text-sky-900 sm:text-3xl">
                        {formatPaymentMethod(paymentMethod)}
                      </h1>
                    </div>
                  </div>
                  <span className="border border-sky-300 bg-sky-100 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-sky-800">
                    DEMO MODE
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  {status === 'processing' ? (
                    <motion.div
                      key="processing"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="py-16 text-center"
                    >
                      <Loader2 className="mx-auto h-10 w-10 animate-spin text-sky-700" />
                      <h2 className="mt-5 font-display text-2xl font-medium text-sky-900">
                        Processing your demo payment...
                      </h2>
                      <p className="mt-2 text-sm text-sky-900/65">
                        Simulating authorization with no real money deducted.
                      </p>
                    </motion.div>
                  ) : status === 'failed' ? (
                    <motion.div
                      key="failed"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="py-10 text-center"
                    >
                      <XCircle className="mx-auto h-12 w-12 text-blush-400" strokeWidth={1.5} />
                      <h2 className="mt-4 font-display text-3xl font-medium text-sky-900">
                        Demo Payment — Failed
                      </h2>
                      <p className="mx-auto mt-2 max-w-md text-sm text-sky-900/75">
                        {errorMessage}
                      </p>
                      <div className="mt-7 flex flex-wrap justify-center gap-3">
                        <Button
                          variant="primary"
                          onClick={() => {
                            setStatus('idle');
                            setErrorMessage('');
                          }}
                        >
                          <RotateCcw className="h-4 w-4" />
                          <span>Retry Payment</span>
                        </Button>
                        <Link to="/checkout">
                          <Button variant="secondary">Return to Checkout</Button>
                        </Link>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="mt-6 space-y-6"
                    >
                      {errorMessage && (
                        <div
                          role="alert"
                          className="border border-blush-400/40 bg-blush-100/85 px-4 py-3 text-sm text-sky-900"
                        >
                          {errorMessage}
                        </div>
                      )}

                      {/* UPI Demo Interface */}
                      {paymentMethod === 'upi' && (
                        <div className="space-y-5">
                          <div className="flex items-center gap-2 text-sm font-medium text-sky-900">
                            <Smartphone className="h-4 w-4 text-sky-700" />
                            <span>Sample UPI Payment Interface</span>
                          </div>

                          <div>
                            <label
                              htmlFor="demo-upi-id"
                              className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                            >
                              Demo UPI ID
                            </label>
                            <input
                              id="demo-upi-id"
                              type="text"
                              value={upiId}
                              onChange={(e) => setUpiId(e.target.value)}
                              placeholder="demo.user@skybank"
                              className="mt-2 w-full border border-sky-900/15 bg-white/90 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                            />
                          </div>

                          <div className="flex flex-col items-center border border-dashed border-sky-900/20 bg-white/60 p-5 text-center">
                            <QrCode className="h-20 w-20 text-sky-900/45" strokeWidth={1.25} />
                            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-sky-700">
                              Demo QR Code (Non-Functional Placeholder)
                            </p>
                            <p className="mt-1 text-xs text-sky-900/60">
                              Use the simulation controls below to complete or fail this demo
                              payment.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Card Demo Interface */}
                      {(paymentMethod === 'credit_card' || paymentMethod === 'debit_card') && (
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-sm font-medium text-sky-900">
                            <CreditCard className="h-4 w-4 text-sky-700" />
                            <span>Sample Card Details (Never Saved or Transmitted)</span>
                          </div>

                          <div>
                            <label
                              htmlFor="demo-card-holder"
                              className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                            >
                              Cardholder Name (Demo)
                            </label>
                            <input
                              id="demo-card-holder"
                              type="text"
                              value={cardHolder}
                              onChange={(e) => setCardHolder(e.target.value)}
                              className="mt-2 w-full border border-sky-900/15 bg-white/90 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="demo-card-number"
                              className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                            >
                              Demo Card Number
                            </label>
                            <input
                              id="demo-card-number"
                              type="text"
                              inputMode="numeric"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                              className="mt-2 w-full border border-sky-900/15 bg-white/90 px-4 py-2.5 text-sm font-mono text-sky-900 outline-none focus:border-sky-700"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label
                                htmlFor="demo-card-expiry"
                                className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                              >
                                Expiry (MM/YY)
                              </label>
                              <input
                                id="demo-card-expiry"
                                type="text"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value)}
                                placeholder="12/28"
                                className="mt-2 w-full border border-sky-900/15 bg-white/90 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="demo-card-cvv"
                                className="block text-xs font-semibold uppercase tracking-[0.16em] text-sky-900/80"
                              >
                                Demo CVV
                              </label>
                              <input
                                id="demo-card-cvv"
                                type="password"
                                maxLength={4}
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value)}
                                className="mt-2 w-full border border-sky-900/15 bg-white/90 px-4 py-2.5 text-sm text-sky-900 outline-none focus:border-sky-700"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Net Banking Demo Interface */}
                      {paymentMethod === 'net_banking' && (
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-sm font-medium text-sky-900">
                            <Landmark className="h-4 w-4 text-sky-700" />
                            <span>Select a Sample Demo Bank</span>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2">
                            {SAMPLE_BANKS.map((bank) => (
                              <label
                                key={bank}
                                className={`flex cursor-pointer items-center gap-2.5 border p-3.5 text-sm ${
                                  selectedBank === bank
                                    ? 'border-sky-700 bg-sky-50/80 font-medium text-sky-900'
                                    : 'border-sky-900/12 bg-white/70 text-sky-900/75'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="demoBank"
                                  value={bank}
                                  checked={selectedBank === bank}
                                  onChange={() => setSelectedBank(bank)}
                                  className="accent-sky-700"
                                />
                                <span>{bank}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Simulation Controls */}
                      <div className="border-t border-sky-900/10 pt-5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-700">
                          Demo Simulation Controls
                        </p>
                        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                          <Button
                            type="button"
                            variant="primary"
                            className="flex-1"
                            onClick={() => runDemoSimulation('success')}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Pay Now (Simulate Success)</span>
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            className="flex-1"
                            onClick={() => runDemoSimulation('failed')}
                          >
                            <XCircle className="h-4 w-4 text-blush-400" />
                            <span>Simulate Failed Payment</span>
                          </Button>
                        </div>

                        <div className="mt-4 text-center">
                          <Link
                            to="/cart"
                            className="text-xs font-medium text-sky-900/65 underline hover:text-sky-900"
                          >
                            Cancel and return to cart
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Order Summary Sidebar */}
              <aside className="liquid-glass p-6 lg:col-span-5">
                <h2 className="font-display text-2xl font-medium text-sky-900">
                  Order Summary
                </h2>
                <ul className="mt-4 divide-y divide-sky-900/10 border-y border-sky-900/10">
                  {cart.items.map(({ product, quantity, subtotal }) => (
                    <li
                      key={product.id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <span>
                        {product.name} &times; {quantity}
                      </span>
                      <span className="font-semibold">${Number(subtotal).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex justify-between text-base font-semibold text-sky-900">
                  <span>Amount to Pay (Demo)</span>
                  <span>${Number(cart.totalAmount).toFixed(2)}</span>
                </div>

                <div className="mt-5 border-t border-sky-900/10 pt-4 text-xs text-sky-900/70">
                  <p className="font-semibold text-sky-900">Delivering To</p>
                  <p className="mt-1">
                    {deliveryAddress.fullName} &bull; {deliveryAddress.phone}
                  </p>
                  <p>
                    {deliveryAddress.street}, {deliveryAddress.city}, {deliveryAddress.state}{' '}
                    {deliveryAddress.postalCode}
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </Container>
      </section>
    </Layout>
  );
}
