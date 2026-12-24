import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CakeSlice, Minus, Plus, ShoppingBag } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Container } from '../components/ui/Container';
import { Button } from '../components/ui/Button';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await apiClient.get(`/products/${id}`);
        if (active) {
          setProduct(data.product);
          setSelectedImage(0);
          setQuantity(1);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProduct();
    return () => {
      active = false;
    };
  }, [id]);

  const handleAdd = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/shop/${id}` } } });
      return;
    }

    setAdding(true);
    setFeedback('');
    try {
      await addItem(product._id, quantity);
      setFeedback('Added to your SkyCakes bag.');
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setAdding(false);
    }
  };

  return (
    <Layout>
      <section className="bg-cloud-50 py-14 sm:py-20">
        <Container>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-medium text-sky-700 hover:text-sky-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Catalogue</span>
          </Link>

          {loading ? (
            <div className="mt-10 grid gap-12 lg:grid-cols-12">
              <div className="aspect-[4/3] animate-pulse bg-sky-50 lg:col-span-6" />
              <div className="space-y-4 lg:col-span-6">
                <div className="h-6 w-1/4 animate-pulse bg-sky-50" />
                <div className="h-10 w-2/3 animate-pulse bg-sky-50" />
                <div className="h-24 w-full animate-pulse bg-sky-50" />
              </div>
            </div>
          ) : error || !product ? (
            <div className="mt-10 border border-blush-400/40 bg-blush-100/70 p-10 text-center">
              <h1 className="font-display text-3xl text-sky-900">Cake not found</h1>
              <p className="mt-2 text-sm text-sky-900/70">{error || 'This product is unavailable.'}</p>
              <Link to="/shop" className="mt-6 inline-block">
                <Button variant="secondary">Return to Shop</Button>
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:items-start">
              {/* Image Gallery */}
              <div className="lg:col-span-6">
                <div className="aspect-[4/3] overflow-hidden border border-sky-900/10 bg-sky-50 shadow-soft">
                  {product.images?.[selectedImage]?.url ? (
                    <img
                      src={product.images[selectedImage].url}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sky-900/25">
                      <CakeSlice className="h-14 w-14" strokeWidth={1.25} />
                    </div>
                  )}
                </div>

                {product.images?.length > 1 && (
                  <div className="mt-4 flex gap-3 overflow-x-auto">
                    {product.images.map((img, idx) => (
                      <button
                        key={img.publicId || idx}
                        type="button"
                        onClick={() => setSelectedImage(idx)}
                        className={`h-20 w-24 shrink-0 overflow-hidden border transition-opacity cursor-pointer ${
                          selectedImage === idx
                            ? 'border-sky-700 opacity-100'
                            : 'border-sky-900/10 opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={`${product.name} view ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
                  {product.category}
                </p>
                <h1 className="mt-2 font-display text-4xl font-medium text-sky-900 sm:text-5xl">
                  {product.name}
                </h1>
                <p className="mt-4 text-2xl font-semibold text-sky-900">
                  ${Number(product.price).toFixed(2)}
                </p>

                <p className="mt-6 text-base leading-relaxed text-sky-900/75">
                  {product.description}
                </p>

                <p className="mt-5 text-sm font-medium text-sky-900/70">
                  Availability:{' '}
                  <span className={product.stock > 0 ? 'text-sky-700' : 'text-blush-400'}>
                    {product.stock > 0 ? `${product.stock} in stock` : 'Currently sold out'}
                  </span>
                </p>

                {product.stock > 0 && (
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <div className="inline-flex items-center border border-sky-900/15 bg-white">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="p-3 text-sky-900/75 hover:bg-sky-50 cursor-pointer"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-10 text-center text-sm font-semibold text-sky-900">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                        className="p-3 text-sky-900/75 hover:bg-sky-50 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <Button onClick={handleAdd} disabled={adding} size="lg">
                      <ShoppingBag className="h-4 w-4" />
                      <span>{adding ? 'Adding...' : 'Add to Cart'}</span>
                    </Button>
                  </div>
                )}

                {feedback && (
                  <div
                    role="status"
                    className="mt-6 border border-sky-700/20 bg-sky-50 px-4 py-3 text-sm text-sky-900"
                  >
                    {feedback}{' '}
                    <Link to="/cart" className="font-semibold underline">
                      View Cart
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </Container>
      </section>
    </Layout>
  );
}
