import { useState, useEffect, useCallback, useMemo } from 'react';
import { Search, ClipboardList } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Button } from '../../components/ui/Button';
import { apiClient } from '../../api/client';
import { formatPaymentMethod, formatPaymentStatusLabel } from '../../utils/paymentDisplay';

const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'baking',
  'out_for_delivery',
  'delivered',
  'cancelled',
];
const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'];

export function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50 };
      if (statusFilter !== 'all') params.status = statusFilter;
      const { data } = await apiClient.get('/orders', { params });
      const fetched = data.orders || [];
      setOrders(fetched);
      setSelectedOrder((prev) =>
        prev ? fetched.find((o) => o._id === prev._id) || fetched[0] || null : fetched[0] || null
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (order) =>
        order._id.toLowerCase().includes(q) ||
        order.user?.name?.toLowerCase().includes(q) ||
        order.user?.email?.toLowerCase().includes(q)
    );
  }, [orders, searchQuery]);

  const handleStatusChange = async (orderId, orderStatus) => {
    setUpdatingId(orderId);
    try {
      const { data } = await apiClient.patch(`/orders/${orderId}/status`, { orderStatus });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, orderStatus: data.order.orderStatus } : o))
      );
      setSelectedOrder((prev) =>
        prev?._id === orderId ? { ...prev, orderStatus: data.order.orderStatus } : prev
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePaymentChange = async (orderId, paymentStatus) => {
    setUpdatingId(orderId);
    try {
      const { data } = await apiClient.patch(`/orders/${orderId}/payment`, { paymentStatus });
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId ? { ...o, paymentStatus: data.order.paymentStatus } : o
        )
      );
      setSelectedOrder((prev) =>
        prev?._id === orderId ? { ...prev, paymentStatus: data.order.paymentStatus } : prev
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AdminLayout
      title="Order Management"
      subtitle="Review customer orders, delivery details, and update kitchen or payment statuses."
    >
      {/* Search & Status Filter */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sky-900/45"
            strokeWidth={1.6}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order ID or customer..."
            aria-label="Search orders"
            className="w-full border border-sky-900/15 bg-white/85 py-2.5 pr-4 pl-10 text-sm text-sky-900 outline-none focus:border-sky-700"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', ...ORDER_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                statusFilter === status
                  ? 'border-sky-900 bg-sky-900 text-cloud-50'
                  : 'border-sky-900/15 bg-white/75 text-sky-900/75 hover:text-sky-900'
              }`}
            >
              {status.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 border border-blush-400/40 bg-blush-100/80 px-4 py-3 text-sm text-sky-900"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-72 animate-pulse border border-sky-900/10 bg-white/60" />
      ) : filteredOrders.length === 0 ? (
        <div className="liquid-glass px-6 py-16 text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-sky-900/35" strokeWidth={1.3} />
          <h2 className="mt-4 font-display text-3xl font-medium text-sky-900">
            No orders found
          </h2>
          <p className="mt-2 text-sm text-sky-900/65">
            Customer orders will appear here once placed.
          </p>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Orders List */}
          <div className="space-y-3 lg:col-span-7">
            {filteredOrders.map((order) => {
              const active = selectedOrder?._id === order._id;
              return (
                <button
                  key={order._id}
                  type="button"
                  onClick={() => setSelectedOrder(order)}
                  className={`w-full text-left liquid-glass p-5 transition-all cursor-pointer ${
                    active ? 'ring-2 ring-sky-700' : 'hover:bg-white/90'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-sky-900">
                      #{order._id.slice(-8).toUpperCase()}
                    </span>
                    <span className="text-sm font-semibold text-sky-900">
                      ${Number(order.totalAmount).toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-sky-900">
                    {order.user?.name || 'Customer'} &bull;{' '}
                    <span className="text-xs font-normal text-sky-900/65">
                      {order.user?.email}
                    </span>
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
                    <span className="border border-sky-300 bg-sky-50 px-2 py-0.5 text-sky-800">
                      {order.orderStatus.replace(/_/g, ' ')}
                    </span>
                    <span className="border border-sky-900/15 bg-white/80 px-2 py-0.5 text-sky-900/75">
                      Payment: {order.paymentStatus}
                    </span>
                    <span className="ml-auto text-[11px] font-normal normal-case text-sky-900/55">
                      {new Date(order.createdAt).toLocaleString()}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Order Detail & Controls */}
          {selectedOrder && (
            <aside className="liquid-glass p-6 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
                Order Details
              </p>
              <h2 className="mt-1 font-display text-2xl font-medium text-sky-900">
                #{selectedOrder._id.slice(-8).toUpperCase()}
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-sky-900/70">
                    Order Status
                  </label>
                  <select
                    value={selectedOrder.orderStatus}
                    disabled={updatingId === selectedOrder._id}
                    onChange={(e) => handleStatusChange(selectedOrder._id, e.target.value)}
                    className="mt-1.5 w-full border border-sky-900/15 bg-white px-3 py-2 text-sm text-sky-900 outline-none focus:border-sky-700"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-sky-900/70">
                    Payment Status
                  </label>
                  <select
                    value={selectedOrder.paymentStatus}
                    disabled={updatingId === selectedOrder._id}
                    onChange={(e) => handlePaymentChange(selectedOrder._id, e.target.value)}
                    className="mt-1.5 w-full border border-sky-900/15 bg-white px-3 py-2 text-sm text-sky-900 outline-none focus:border-sky-700"
                  >
                    {PAYMENT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6 border-t border-sky-900/10 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-700">
                  Items
                </h3>
                <ul className="mt-2.5 space-y-2 text-sm">
                  {selectedOrder.items.map((item, idx) => (
                    <li key={`${item.product}-${idx}`} className="flex justify-between">
                      <span>
                        {item.name} &times; {item.quantity}
                      </span>
                      <span className="font-medium">
                        ${(Number(item.price) * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex justify-between border-t border-sky-900/10 pt-2.5 font-semibold">
                  <span>Total ({formatPaymentMethod(selectedOrder.paymentMethod)})</span>
                  <span>${Number(selectedOrder.totalAmount).toFixed(2)}</span>
                </div>
                <p className="mt-1.5 text-xs text-sky-700">
                  {formatPaymentStatusLabel(
                    selectedOrder.paymentMethod,
                    selectedOrder.paymentStatus
                  )}
                  {selectedOrder.transactionReference
                    ? ` • ${selectedOrder.transactionReference}`
                    : ''}
                </p>
              </div>

              <div className="mt-6 border-t border-sky-900/10 pt-4 text-sm text-sky-900/75">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-700">
                  Delivery Address
                </h3>
                <p className="mt-2 font-semibold text-sky-900">
                  {selectedOrder.deliveryAddress.fullName}
                </p>
                <p>{selectedOrder.deliveryAddress.phone}</p>
                <p>{selectedOrder.deliveryAddress.street}</p>
                <p>
                  {selectedOrder.deliveryAddress.city}, {selectedOrder.deliveryAddress.state}{' '}
                  {selectedOrder.deliveryAddress.postalCode}
                </p>
              </div>
            </aside>
          )}
        </div>
      )}
    </AdminLayout>
  );
}
