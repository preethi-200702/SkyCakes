import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CakeSlice, ArrowRight } from 'lucide-react';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';
import { apiClient } from '../../api/client';

const PLACEHOLDER_SLOTS = [1, 2, 3];

export function FeaturedCollection() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchFeatured = async () => {
      try {
        const { data } = await apiClient.get('/products', { params: { limit: 3 } });
        if (active) {
          setProducts(data.products || []);
        }
      } catch {
        if (active) {
          setProducts([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    fetchFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="collection" className="border-t border-sky-900/8 bg-cloud-50 py-24 sm:py-28">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            eyebrow="Featured Collection"
            title="Fresh from the SkyCakes Kitchen"
            subtitle="Our seasonal creations are baked to order in small batches. Real cakes and pricing appear here as they are published."
          />
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-medium text-sky-700 transition-colors hover:text-sky-900"
          >
            <span>View Full Catalogue</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="mt-14"
        >
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {PLACEHOLDER_SLOTS.map((slot) => (
                <div
                  key={slot}
                  className="aspect-[4/5] animate-pulse border border-sky-900/10 bg-sky-50/40 p-6"
                />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <Link
                  key={product._id}
                  to={`/shop/${product._id}`}
                  className="group liquid-glass flex flex-col transition-shadow hover:shadow-cloud"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-sky-50">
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
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
                        {product.category}
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl font-medium text-sky-900">
                        {product.name}
                      </h3>
                    </div>
                    <p className="mt-4 text-base font-semibold text-sky-900">
                      ${Number(product.price).toFixed(2)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {PLACEHOLDER_SLOTS.map((slot) => (
                  <div
                    key={slot}
                    aria-hidden="true"
                    className="flex aspect-[4/5] flex-col justify-between border border-dashed border-sky-900/15 bg-gradient-to-b from-sky-50/50 to-cloud-100/40 p-6"
                  >
                    <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-sky-900/35">
                      <span>Display 0{slot}</span>
                      <span>Awaiting Bake</span>
                    </div>
                    <div className="my-auto flex flex-col items-center text-center text-sky-900/30">
                      <CakeSlice className="h-9 w-9" strokeWidth={1.25} />
                    </div>
                    <div className="space-y-2 border-t border-sky-900/10 pt-4">
                      <div className="h-3 w-2/3 bg-sky-900/8" />
                      <div className="h-2.5 w-1/3 bg-sky-900/6" />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-10 border border-sky-900/10 bg-sky-50/60 px-6 py-5 text-center">
                <p className="font-display text-xl font-medium text-sky-900">
                  No cakes are listed yet
                </p>
                <p className="mt-1 text-sm text-sky-900/65">
                  This collection updates automatically once products are published from the
                  SkyCakes Admin Kitchen.
                </p>
              </div>
            </>
          )}
        </motion.div>
      </Container>
    </section>
  );
}
