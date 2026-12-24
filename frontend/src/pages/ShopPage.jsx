import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, CakeSlice, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Container } from '../components/ui/Container';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Button } from '../components/ui/Button';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const CATEGORIES = ['all', 'signature', 'seasonal', 'celebration', 'pastries'];

export function ShopPage() {
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0, total: 0 });
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingId, setAddingId] = useState(null);
  const [feedback, setFeedback] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 9 };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (category !== 'all') params.category = category;

      const { data } = await apiClient.get('/products', { params });
      setProducts(data.products || []);
      setPagination(data.pagination || { page: 1, totalPages: 0, total: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, category]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput);
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setPage(1);
  };

  const handleAddToCart = async (productId) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/shop' } } });
      return;
    }

    setAddingId(productId);
    setFeedback('');
    try {
      await addItem(productId, 1);
      setFeedback('Added to your SkyCakes bag.');
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setAddingId(null);
    }
  };

  return (
    <Layout>
      <section className="bg-sky-horizon border-b border-sky-900/8 py-14 sm:py-20">
        <Container>
          <SectionHeader
            eyebrow="Bakery Catalogue"
            title="Handcrafted Cakes & Confections"
            subtitle="Explore our current kitchen offerings. Every cake is baked fresh in small batches."
          />

          {/* Search & Category Controls */}
          <div className="mt-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <form onSubmit={handleSearchSubmit} className="flex w-full max-w-md gap-2">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sky-900/45"
                  strokeWidth={1.6}
                />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search cakes by name..."
                  aria-label="Search cakes by name"
                  className="w-full border border-sky-900/15 bg-white/85 py-2.5 pr-4 pl-10 text-sm text-sky-900 outline-none transition-colors focus:border-sky-700"
                />
              </div>
              <Button type="submit" variant="primary" size="md">
                Search
              </Button>
            </form>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`border px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                      active
                        ? 'border-sky-900 bg-sky-900 text-cloud-50'
                        : 'border-sky-900/15 bg-white/75 text-sky-900/75 hover:border-sky-700/40 hover:text-sky-900'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {feedback && (
            <div
              role="status"
              className="mt-6 border border-sky-700/20 bg-sky-50 px-4 py-3 text-sm text-sky-900"
            >
              {feedback}
            </div>
          )}
        </Container>
      </section>

      <section className="bg-cloud-50 py-14 sm:py-20">
        <Container>
          {error ? (
            <div className="border border-blush-400/40 bg-blush-100/70 p-8 text-center">
              <p className="font-display text-2xl text-sky-900">Unable to load catalogue</p>
              <p className="mt-2 text-sm text-sky-900/70">{error}</p>
              <Button onClick={fetchProducts} variant="secondary" className="mt-5">
                Try Again
              </Button>
            </div>
          ) : loading ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="aspect-[4/5] animate-pulse border border-sky-900/10 bg-sky-50/40"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="border border-dashed border-sky-900/20 bg-sky-50/50 px-6 py-16 text-center">
              <CakeSlice className="mx-auto h-10 w-10 text-sky-900/35" strokeWidth={1.3} />
              <h2 className="mt-4 font-display text-3xl font-medium text-sky-900">
                No cakes match this selection yet
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-sky-900/65">
                {searchQuery || category !== 'all'
                  ? 'Try clearing your search or choosing another category.'
                  : 'Our pastry display is awaiting its first published creations from the SkyCakes Kitchen.'}
              </p>
              {(searchQuery || category !== 'all') && (
                <Button
                  variant="secondary"
                  className="mt-6"
                  onClick={() => {
                    setSearchInput('');
                    setSearchQuery('');
                    setCategory('all');
                    setPage(1);
                  }}
                >
                  Reset Filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <article
                    key={product._id}
                    className="group liquid-glass flex flex-col transition-shadow hover:shadow-cloud"
                  >
                    <Link to={`/shop/${product._id}`} className="block aspect-[4/3] overflow-hidden bg-sky-50">
                      {product.images?.[0]?.url ? (
                        <img
                          src={product.images[0].url}
                          alt={product.name}
                          loading="lazy"
                          className="flavour-spin-hover h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sky-900/25">
                          <CakeSlice className="h-10 w-10" strokeWidth={1.25} />
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
                            {product.category}
                          </span>
                          <span className="text-xs text-sky-900/55">
                            {product.stock > 0 ? `${product.stock} left` : 'Out of stock'}
                          </span>
                        </div>

                        <Link to={`/shop/${product._id}`}>
                          <h2 className="mt-2 font-display text-2xl font-medium text-sky-900 hover:text-sky-700">
                            {product.name}
                          </h2>
                        </Link>
                        <p className="mt-2 line-clamp-2 text-sm text-sky-900/70">
                          {product.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-sky-900/10 pt-4">
                        <span className="text-lg font-semibold text-sky-900">
                          ${Number(product.price).toFixed(2)}
                        </span>
                        <Button
                          size="sm"
                          disabled={product.stock === 0 || addingId === product._id}
                          onClick={() => handleAddToCart(product._id)}
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>
                            {product.stock === 0
                              ? 'Sold Out'
                              : addingId === product._id
                                ? 'Adding...'
                                : 'Add to Cart'}
                          </span>
                        </Button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </Button>
                  <span className="text-sm text-sky-900/75">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </Container>
      </section>
    </Layout>
  );
}
