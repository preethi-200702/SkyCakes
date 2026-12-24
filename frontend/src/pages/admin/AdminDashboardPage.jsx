import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  CakeSlice,
  ClipboardList,
  Clock,
  Users,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Button } from '../../components/ui/Button';
import { apiClient } from '../../api/client';

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/admin/stats');
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const stats = data?.stats;
  const cards = stats
    ? [
        {
          label: 'Total Products',
          value: stats.totalProducts,
          note: `${stats.availableProducts} available publicly`,
          icon: CakeSlice,
        },
        {
          label: 'Available Products',
          value: stats.availableProducts,
          note: 'Currently listed in shop',
          icon: CheckCircle2,
        },
        {
          label: 'Total Orders',
          value: stats.totalOrders,
          note: `${stats.pendingOrders} awaiting confirmation`,
          icon: ClipboardList,
        },
        {
          label: 'Pending Orders',
          value: stats.pendingOrders,
          note: 'Requires kitchen review',
          icon: Clock,
        },
        {
          label: 'Total Customers',
          value: stats.totalCustomers,
          note: 'Registered customer accounts',
          icon: Users,
        },
        {
          label: 'Paid Revenue',
          value: `$${Number(stats.revenue).toFixed(2)}`,
          note: 'Sum of paid, non-cancelled orders',
          icon: DollarSign,
        },
      ]
    : [];

  return (
    <AdminLayout
      title="Kitchen Overview"
      subtitle="Live bakery metrics computed directly from MongoDB."
      actions={
        <Link to="/admin/products">
          <Button variant="primary" size="sm">
            Manage Products
          </Button>
        </Link>
      }
    >
      {error ? (
        <div className="liquid-glass p-8 text-center">
          <p className="font-display text-2xl text-sky-900">Unable to load dashboard</p>
          <p className="mt-2 text-sm text-sky-900/70">{error}</p>
          <Button onClick={fetchStats} variant="secondary" className="mt-5">
            Retry
          </Button>
        </div>
      ) : loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-32 animate-pulse border border-sky-900/10 bg-white/60" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {/* KPI Grid */}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="liquid-glass p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
                      {card.label}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center border border-sky-900/10 bg-white/70 text-sky-700">
                      <Icon className="h-4 w-4" strokeWidth={1.7} />
                    </div>
                  </div>
                  <p className="mt-3 font-display text-4xl font-semibold text-sky-900">
                    {card.value}
                  </p>
                  <p className="mt-1.5 text-xs text-sky-900/60">{card.note}</p>
                </div>
              );
            })}
          </div>

          {/* Recent Orders & Low Stock */}
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Recent Orders */}
            <section className="liquid-glass p-6 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-sky-900/10 pb-4">
                <h2 className="font-display text-2xl font-medium text-sky-900">
                  Recent Orders
                </h2>
                <Link
                  to="/admin/orders"
                  className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.16em] text-sky-700 hover:text-sky-900"
                >
                  <span>View All</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {!data.recentOrders?.length ? (
                <p className="py-10 text-center text-sm text-sky-900/60">
                  No customer orders have been placed yet.
                </p>
              ) : (
                <ul className="divide-y divide-sky-900/10">
                  {data.recentOrders.map((order) => (
                    <li
                      key={order._id}
                      className="flex items-center justify-between gap-4 py-3.5 text-sm"
                    >
                      <div>
                        <p className="font-medium text-sky-900">
                          {order.user?.name || 'Customer'}{' '}
                          <span className="font-mono text-xs text-sky-900/55">
                            #{order._id.slice(-6).toUpperCase()}
                          </span>
                        </p>
                        <p className="text-xs capitalize text-sky-900/60">
                          {order.orderStatus.replace(/_/g, ' ')} &bull;{' '}
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="font-semibold text-sky-900">
                        ${Number(order.totalAmount).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Low Stock Alerts */}
            <section className="liquid-glass p-6 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-sky-900/10 pb-4">
                <h2 className="font-display text-2xl font-medium text-sky-900">
                  Low Stock Alerts
                </h2>
                <AlertTriangle className="h-4 w-4 text-gold-400" />
              </div>

              {!data.lowStockProducts?.length ? (
                <p className="py-10 text-center text-sm text-sky-900/60">
                  No low-stock products at this time.
                </p>
              ) : (
                <ul className="divide-y divide-sky-900/10">
                  {data.lowStockProducts.map((prod) => (
                    <li
                      key={prod._id}
                      className="flex items-center justify-between gap-3 py-3.5 text-sm"
                    >
                      <div>
                        <p className="font-medium text-sky-900">{prod.name}</p>
                        <p className="text-xs capitalize text-sky-900/60">{prod.category}</p>
                      </div>
                      <span
                        className={`border px-2.5 py-0.5 text-xs font-semibold ${
                          prod.stock === 0
                            ? 'border-blush-300 bg-blush-100 text-blush-400'
                            : 'border-gold-400/40 bg-cloud-100 text-sky-900'
                        }`}
                      >
                        {prod.stock} left
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
