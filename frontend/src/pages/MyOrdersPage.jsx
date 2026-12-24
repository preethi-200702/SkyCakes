import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Container } from '../components/ui/Container';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Button } from '../components/ui/Button';
import { apiClient } from '../api/client';

const STATUS_BADGE = {
  pending: 'bg-sky-100 text-sky-900 border-sky-300/50',
  confirmed: 'bg-sky-200/70 text-sky-900 border-sky-500/40',
  baking: 'bg-blush-100 text-sky-900 border-blush-300',
  out_for_delivery: 'bg-sky-100 text-sky-700 border-sky-500/40',
  delivered: 'bg-emerald-50 text-emerald-900 border-emerald-300',
  cancelled: 'bg-blush-100 text-blush-400 border-blush-300',
};

const formatStatus = (status) => status.replace(/_/g, ' ');

export function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchOrders = async () => {
      try {
        const { data } = await apiClient.get('/orders/my');
        if (active) setOrders(data.orders || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchOrders();
    return () => {
      active = false;
    };
  }, []);

  return (
    <Layout>
      <section className="bg-sky-horizon min-h-[75vh] py-14 sm:py-20">
        <Container>
          <SectionHeader
            eyebrow="Order History"
            title="My Orders"
            subtitle="Track your SkyCakes orders from our kitchen to your celebration table."
          />

          {error && (
            <div
              role="alert"
              className="mt-8 border border-blush-400/40 bg-blush-100/80 px-4 py-3 text-sm text-sky-900"
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="mt-10 space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-28 animate-pulse border border-sky-900/10 bg-white/70" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="mt-10 border border-dashed border-sky-900/20 bg-white/75 px-6 py-16 text-center">
              <Package className="mx-auto h-10 w-10 text-sky-900/35" strokeWidth={1.3} />
              <h2 className="mt-4 font-display text-3xl font-medium text-sky-900">
                No orders yet
              </h2>
              <p className="mt-2 text-sm text-sky-900/65">
                When you place an order, it will appear here with live kitchen status updates.
              </p>
              <Link to="/shop" className="mt-6 inline-block">
                <Button variant="primary">Explore Cakes</Button>
              </Link>
            </div>
          ) : (
            <div className="mt-10 space-y-4">
              {orders.map((order) => (
                <Link
                  key={order._id}
                  to={`/orders/${order._id}`}
                  className="flex flex-col justify-between gap-4 border border-sky-900/10 bg-white/85 p-6 shadow-soft transition-shadow hover:shadow-cloud sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-sky-900/75">
                        #{order._id.slice(-8).toUpperCase()}
                      </span>
                      <span
                        className={`border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                          STATUS_BADGE[order.orderStatus] || STATUS_BADGE.pending
                        }`}
                      >
                        {formatStatus(order.orderStatus)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-sky-900/70">
                      Placed on{' '}
                      {new Date(order.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}{' '}
                      &bull; {order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s)
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-6 sm:justify-end">
                    <p className="text-lg font-semibold text-sky-900">
                      ${Number(order.totalAmount).toFixed(2)}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700">
                      <span>Details</span>
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Container>
      </section>
    </Layout>
  );
}
