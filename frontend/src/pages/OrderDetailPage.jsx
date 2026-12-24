import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, XCircle } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Container } from '../components/ui/Container';
import { Button } from '../components/ui/Button';
import { apiClient } from '../api/client';
import { formatPaymentMethod, formatPaymentStatusLabel } from '../utils/paymentDisplay';

const TIMELINE_STEPS = [
  { key: 'pending', label: 'Order Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'baking', label: 'Baking' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

export function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchOrder = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await apiClient.get(`/orders/${id}`);
        if (active) setOrder(data.order);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchOrder();
    return () => {
      active = false;
    };
  }, [id]);

  const currentStepIndex = order
    ? TIMELINE_STEPS.findIndex((s) => s.key === order.orderStatus)
    : -1;

  return (
    <Layout>
      <section className="bg-sky-horizon min-h-[75vh] py-14 sm:py-20">
        <Container>
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 text-sm font-medium text-sky-700 hover:text-sky-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to My Orders</span>
          </Link>

          {loading ? (
            <div className="mt-8 h-80 animate-pulse border border-sky-900/10 bg-white/75" />
          ) : error || !order ? (
            <div className="mt-8 border border-blush-400/40 bg-blush-100/80 p-8 text-center">
              <h1 className="font-display text-3xl text-sky-900">Order not found</h1>
              <p className="mt-2 text-sm text-sky-900/70">
                {error || 'You do not have access to view this order.'}
              </p>
              <Link to="/orders" className="mt-6 inline-block">
                <Button variant="secondary">Return to My Orders</Button>
              </Link>
            </div>
          ) : (
            <div className="mt-8 space-y-8">
              {/* Header */}
              <div className="border border-sky-900/10 bg-white/85 p-6 shadow-soft sm:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
                      Order Tracking
                    </p>
                    <h1 className="mt-1 font-display text-3xl font-medium text-sky-900">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </h1>
                    <p className="mt-1 text-sm text-sky-900/65">
                      Placed on{' '}
                      {new Date(order.createdAt).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs uppercase tracking-[0.16em] text-sky-900/60">
                      {formatPaymentMethod(order.paymentMethod)}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-sky-900">
                      {formatPaymentStatusLabel(order.paymentMethod, order.paymentStatus)}
                    </p>
                    {order.transactionReference && (
                      <p className="mt-0.5 font-mono text-xs text-sky-700">
                        Ref: {order.transactionReference}
                      </p>
                    )}
                  </div>
                </div>

                {/* Progress Timeline or Cancelled Banner */}
                {order.orderStatus === 'cancelled' ? (
                  <div className="mt-8 flex items-center gap-3 border border-blush-400/50 bg-blush-100/80 p-4 text-sky-900">
                    <XCircle className="h-5 w-5 shrink-0 text-blush-400" />
                    <div>
                      <p className="text-sm font-semibold">This order was cancelled</p>
                      <p className="text-xs text-sky-900/70">
                        Please contact SkyCakes Studio if you have questions about this cancellation.
                      </p>
                    </div>
                  </div>
                ) : (
                  <ol className="mt-8 grid gap-4 sm:grid-cols-5">
                    {TIMELINE_STEPS.map((step, index) => {
                      const completed = currentStepIndex >= index;
                      const isCurrent = currentStepIndex === index;
                      return (
                        <li
                          key={step.key}
                          className={`border p-3.5 transition-colors ${
                            completed
                              ? 'border-sky-700/40 bg-sky-50/80'
                              : 'border-sky-900/10 bg-cloud-50/60 opacity-60'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-700">
                              0{index + 1}
                            </span>
                            {completed && (
                              <Check className="h-4 w-4 text-sky-700" strokeWidth={2} />
                            )}
                          </div>
                          <p
                            className={`mt-2 text-sm ${
                              isCurrent ? 'font-semibold text-sky-900' : 'font-medium text-sky-900/80'
                            }`}
                          >
                            {step.label}
                          </p>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>

              {/* Items & Delivery */}
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="border border-sky-900/10 bg-white/85 p-6 shadow-soft lg:col-span-7 sm:p-8">
                  <h2 className="font-display text-2xl font-medium text-sky-900">
                    Ordered Cakes
                  </h2>
                  <ul className="mt-4 divide-y divide-sky-900/10 border-y border-sky-900/10">
                    {order.items.map((item, idx) => (
                      <li
                        key={`${item.product}-${idx}`}
                        className="flex items-center justify-between gap-4 py-4 text-sm"
                      >
                        <div>
                          <p className="font-medium text-sky-900">{item.name}</p>
                          <p className="text-xs text-sky-900/60">
                            Qty {item.quantity} &times; ${Number(item.price).toFixed(2)}
                          </p>
                        </div>
                        <span className="font-semibold text-sky-900">
                          ${(Number(item.price) * item.quantity).toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex justify-between text-base font-semibold text-sky-900">
                    <span>Total Amount</span>
                    <span>${Number(order.totalAmount).toFixed(2)}</span>
                  </div>
                </div>

                <div className="border border-sky-900/10 bg-white/85 p-6 shadow-soft lg:col-span-5 sm:p-8">
                  <h2 className="font-display text-2xl font-medium text-sky-900">
                    Delivery Details
                  </h2>
                  <div className="mt-4 space-y-1.5 text-sm text-sky-900/75">
                    <p className="font-semibold text-sky-900">{order.deliveryAddress.fullName}</p>
                    <p>{order.deliveryAddress.phone}</p>
                    <p>{order.deliveryAddress.street}</p>
                    <p>
                      {order.deliveryAddress.city}, {order.deliveryAddress.state}{' '}
                      {order.deliveryAddress.postalCode}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Container>
      </section>
    </Layout>
  );
}
