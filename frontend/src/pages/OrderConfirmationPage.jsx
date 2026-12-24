import { useState, useEffect } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Container } from '../components/ui/Container';
import { Button } from '../components/ui/Button';
import { apiClient } from '../api/client';
import { formatPaymentMethod, formatPaymentStatusLabel } from '../utils/paymentDisplay';

export function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState('');

  useEffect(() => {
    if (order) return;

    let active = true;
    const fetchOrder = async () => {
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
  }, [id, order]);

  return (
    <Layout>
      <section className="bg-sky-horizon min-h-[75vh] py-16 sm:py-24">
        <Container>
          {loading ? (
            <div className="mx-auto max-w-xl h-72 animate-pulse border border-sky-900/10 bg-white/75" />
          ) : error || !order ? (
            <div className="mx-auto max-w-xl border border-blush-400/40 bg-blush-100/75 p-8 text-center">
              <h1 className="font-display text-3xl text-sky-900">Order unavailable</h1>
              <p className="mt-2 text-sm text-sky-900/70">{error || 'Could not load order.'}</p>
              <Link to="/orders" className="mt-6 inline-block">
                <Button variant="secondary">View My Orders</Button>
              </Link>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mx-auto max-w-2xl border border-sky-900/10 bg-white/90 p-8 shadow-cloud sm:p-10"
            >
              <div className="flex items-center gap-3 text-sky-700">
                <CheckCircle2 className="h-7 w-7" strokeWidth={1.6} />
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                  Order Confirmed
                </span>
              </div>

              <h1 className="mt-4 font-display text-4xl font-medium text-sky-900">
                Thank you for your SkyCakes order
              </h1>
              <p className="mt-2 text-sm text-sky-900/70">
                Order Reference:{' '}
                <span className="font-mono font-semibold text-sky-900">{order._id}</span>
              </p>
              <p className="mt-1 text-xs font-semibold text-sky-700">
                {formatPaymentStatusLabel(order.paymentMethod, order.paymentStatus)}
                {order.transactionReference ? ` • Ref: ${order.transactionReference}` : ''}
              </p>

              <div className="mt-8 border-y border-sky-900/10 py-5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
                  Items Ordered
                </h2>
                <ul className="mt-3 space-y-2.5 text-sm">
                  {order.items.map((item, idx) => (
                    <li key={`${item.product}-${idx}`} className="flex justify-between">
                      <span className="text-sky-900">
                        {item.name} &times; {item.quantity}
                      </span>
                      <span className="font-medium text-sky-900">
                        ${(Number(item.price) * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex justify-between border-t border-sky-900/10 pt-3 text-base font-semibold text-sky-900">
                  <span>Total ({formatPaymentMethod(order.paymentMethod)})</span>
                  <span>${Number(order.totalAmount).toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-6 text-sm text-sky-900/75">
                <p className="font-semibold text-sky-900">Delivering To</p>
                <p className="mt-1">
                  {order.deliveryAddress.fullName} &bull; {order.deliveryAddress.phone}
                </p>
                <p>
                  {order.deliveryAddress.street}, {order.deliveryAddress.city},{' '}
                  {order.deliveryAddress.state} {order.deliveryAddress.postalCode}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link to={`/orders/${order._id}`}>
                  <Button variant="primary">
                    <span>Track Order Details</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/shop">
                  <Button variant="secondary">Continue Shopping</Button>
                </Link>
              </div>
            </motion.div>
          )}
        </Container>
      </section>
    </Layout>
  );
}
