import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, CakeSlice } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Container } from '../components/ui/Container';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Button } from '../components/ui/Button';
import { useCart } from '../context/CartContext';

export function CartPage() {
  const { cart, loading, error, updateQuantity, removeItem, clearCart } = useCart();
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');

  const handleQty = async (productId, nextQty) => {
    setActionError('');
    setBusyId(productId);
    try {
      await updateQuantity(productId, nextQty);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (productId) => {
    setActionError('');
    setBusyId(productId);
    try {
      await removeItem(productId);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleClear = async () => {
    setActionError('');
    setBusyId('clear');
    try {
      await clearCart();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Layout>
      <section className="bg-sky-horizon min-h-[70vh] py-14 sm:py-20">
        <Container>
          <SectionHeader
            eyebrow="Your Selection"
            title="Shopping Bag"
            subtitle="All item prices and totals are calculated live from the SkyCakes Kitchen."
          />

          {(error || actionError) && (
            <div
              role="alert"
              className="mt-6 border border-blush-400/40 bg-blush-100/80 px-4 py-3 text-sm text-sky-900"
            >
              {actionError || error}
            </div>
          )}

          {loading ? (
            <div className="mt-10 space-y-4">
              {[1, 2].map((n) => (
                <div key={n} className="h-28 animate-pulse border border-sky-900/10 bg-white/70" />
              ))}
            </div>
          ) : cart.items.length === 0 ? (
            <div className="mt-10 border border-dashed border-sky-900/20 bg-white/70 px-6 py-16 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-sky-900/35" strokeWidth={1.3} />
              <h2 className="mt-4 font-display text-3xl font-medium text-sky-900">
                Your bag is empty
              </h2>
              <p className="mt-2 text-sm text-sky-900/65">
                Browse our catalogue to add freshly baked cakes to your bag.
              </p>
              <Link to="/shop" className="mt-6 inline-block">
                <Button variant="primary">Explore Cakes</Button>
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
              {/* Cart Items */}
              <div className="space-y-4 lg:col-span-8">
                {cart.items.map(({ product, quantity, subtotal }) => (
                  <div
                    key={product.id}
                    className="flex flex-col gap-5 border border-sky-900/10 bg-white/85 p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <Link
                        to={`/shop/${product.id}`}
                        className="h-20 w-24 shrink-0 overflow-hidden border border-sky-900/10 bg-sky-50"
                      >
                        {product.images?.[0]?.url ? (
                          <img
                            src={product.images[0].url}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-sky-900/25">
                            <CakeSlice className="h-6 w-6" strokeWidth={1.25} />
                          </div>
                        )}
                      </Link>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-700">
                          {product.category}
                        </p>
                        <Link
                          to={`/shop/${product.id}`}
                          className="font-display text-xl font-medium text-sky-900 hover:text-sky-700"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-1 text-sm text-sky-900/65">
                          ${Number(product.price).toFixed(2)} each
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-6 sm:justify-end">
                      <div className="inline-flex items-center border border-sky-900/15 bg-cloud-50">
                        <button
                          type="button"
                          aria-label={`Decrease ${product.name} quantity`}
                          disabled={quantity <= 1 || busyId === product.id}
                          onClick={() => handleQty(product.id, quantity - 1)}
                          className="p-2 text-sky-900/75 hover:bg-sky-50 disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-semibold text-sky-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${product.name} quantity`}
                          disabled={quantity >= product.stock || busyId === product.id}
                          onClick={() => handleQty(product.id, quantity + 1)}
                          className="p-2 text-sky-900/75 hover:bg-sky-50 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="min-w-20 text-right font-semibold text-sky-900">
                        ${Number(subtotal).toFixed(2)}
                      </p>

                      <button
                        type="button"
                        aria-label={`Remove ${product.name}`}
                        disabled={busyId === product.id}
                        onClick={() => handleRemove(product.id)}
                        className="p-2 text-sky-900/50 transition-colors hover:text-blush-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}

                <div className="pt-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busyId === 'clear'}
                    onClick={handleClear}
                  >
                    Clear Shopping Bag
                  </Button>
                </div>
              </div>

              {/* Summary */}
              <aside className="border border-sky-900/10 bg-white/85 p-6 shadow-cloud lg:col-span-4">
                <h2 className="font-display text-2xl font-medium text-sky-900">
                  Bag Summary
                </h2>
                <dl className="mt-5 space-y-3 border-y border-sky-900/10 py-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-sky-900/65">Items</dt>
                    <dd className="font-medium text-sky-900">{cart.itemCount}</dd>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-sky-900">
                    <dt>Total</dt>
                    <dd>${Number(cart.totalAmount).toFixed(2)}</dd>
                  </div>
                </dl>
                <div className="mt-6 space-y-3">
                  <Link to="/checkout" className="block">
                    <Button variant="primary" className="w-full">
                      Proceed to Checkout
                    </Button>
                  </Link>
                  <Link to="/shop" className="block">
                    <Button variant="secondary" className="w-full">
                      Continue Shopping
                    </Button>
                  </Link>
                </div>
              </aside>
            </div>
          )}
        </Container>
      </section>
    </Layout>
  );
}
