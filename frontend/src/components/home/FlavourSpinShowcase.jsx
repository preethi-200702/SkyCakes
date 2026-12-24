import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCw, Sparkles, ArrowRight } from 'lucide-react';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';
import { Button } from '../ui/Button';
import { apiClient } from '../../api/client';

const DECORATIVE_FLAVOURS = [
  {
    id: 'sky-vanilla',
    name: 'Sky Vanilla & Berry',
    note: 'Butterfly-pea whipped mascarpone, Madagascar vanilla bean sponge, wild blueberries.',
    image: '/images/skycakes/cakes/sky-vanilla-berry-cake.jpg',
    alt: 'Overhead view of a sky-blue and cream chiffon cake topped with blueberries and white blossoms',
    accent: 'bg-sky-200/70',
  },
  {
    id: 'dark-ganache',
    name: 'Velvet Cacao Pour',
    note: '70% single-origin dark chocolate ganache, espresso-soaked crumb, edible gold leaf.',
    image: '/images/skycakes/cakes/chocolate-ganache-pour-cake.jpg',
    alt: 'Overhead view of a dark chocolate ganache drip cake with gold leaf flakes',
    accent: 'bg-gold-400/25',
  },
  {
    id: 'blush-berry',
    name: 'Blush Strawberry Chiffon',
    note: 'Macerated orchard strawberries, rosewater meringue kisses, cloud-soft chiffon.',
    image: '/images/skycakes/cakes/blush-strawberry-chiffon.jpg',
    alt: 'Overhead view of a blush pink strawberry cream cake with meringue kisses',
    accent: 'bg-blush-300/45',
  },
  {
    id: 'matcha-cloud',
    name: 'Matcha Cloud Entremet',
    note: 'Ceremonial Uji matcha glaze, toasted white chocolate curls, yuzu curd center.',
    image: '/images/skycakes/cakes/matcha-cloud-entremet.jpg',
    alt: 'Overhead view of a pastel matcha and vanilla cream cake with white chocolate curls',
    accent: 'bg-sky-100',
  },
];

export function FlavourSpinShowcase() {
  const [realProducts, setRealProducts] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [spinAngle, setSpinAngle] = useState(0);

  useEffect(() => {
    let active = true;
    const loadRealProducts = async () => {
      try {
        const { data } = await apiClient.get('/products', { params: { limit: 4 } });
        const withImages = (data.products || []).filter((p) => p.images?.[0]?.url);
        if (active && withImages.length > 0) {
          setRealProducts(withImages);
        }
      } catch {
        // Silently fall back to decorative craft preview
      }
    };
    loadRealProducts();
    return () => {
      active = false;
    };
  }, []);

  const isLiveProducts = realProducts.length > 0;
  const items = isLiveProducts
    ? realProducts.map((p) => ({
        id: p._id,
        name: p.name,
        note: p.description,
        image: p.images[0].url,
        alt: p.name,
        accent: 'bg-sky-100',
        productId: p._id,
      }))
    : DECORATIVE_FLAVOURS;

  const current = items[activeIndex % items.length];

  const handleSelect = (idx) => {
    setActiveIndex(idx);
    setSpinAngle((prev) => prev + 45);
  };

  return (
    <section className="border-t border-sky-900/8 bg-sky-horizon py-20 sm:py-28">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Interactive Spinning Plate */}
          <div className="flex flex-col items-center lg:col-span-6">
            <div className="relative flex h-72 w-72 items-center justify-center sm:h-96 sm:w-96">
              <div
                aria-hidden="true"
                className={`absolute inset-4 rounded-full blur-2xl transition-colors duration-500 ${current.accent}`}
              />
              <motion.div
                animate={{ rotate: spinAngle }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="liquid-glass relative h-64 w-64 overflow-hidden rounded-full p-2.5 shadow-cloud sm:h-84 sm:w-84"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={current.id}
                    src={current.image}
                    alt={current.alt}
                    loading="lazy"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.35 }}
                    className="flavour-spin-hover h-full w-full rounded-full object-cover"
                  />
                </AnimatePresence>
              </motion.div>
            </div>
          </div>

          {/* Flavour Selector Controls */}
          <div className="lg:col-span-6">
            <SectionHeader
              eyebrow={
                isLiveProducts
                  ? 'Flavour Spin — Live Kitchen Picks'
                  : 'Flavour Spin — Decorative Craft Preview'
              }
              title="Tap to spin through our flavour profiles."
              subtitle={
                isLiveProducts
                  ? 'Select any creation below to inspect its finish and jump directly to ordering.'
                  : 'An interactive preview of our signature tasting notes. Published cakes will appear here automatically once added in the Admin Kitchen.'
              }
            />

            <div className="mt-8 grid gap-3 sm:grid-cols-2" role="tablist" aria-label="Cake flavours">
              {items.map((item, idx) => {
                const selected = idx === activeIndex % items.length;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleSelect(idx)}
                    className={`flex items-center justify-between gap-3 border px-4 py-3.5 text-left transition-all cursor-pointer ${
                      selected
                        ? 'liquid-glass border-sky-700 text-sky-900 shadow-soft'
                        : 'border-sky-900/12 bg-white/60 text-sky-900/75 hover:bg-white/90'
                    }`}
                  >
                    <span className="text-sm font-semibold">{item.name}</span>
                    <RotateCw
                      className={`h-4 w-4 shrink-0 transition-transform duration-500 ${
                        selected ? 'rotate-90 text-sky-700' : 'text-sky-900/40'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="liquid-glass mt-6 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
                <Sparkles className="h-3.5 w-3.5 text-gold-400" />
                <span>{current.name}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-sky-900/75">{current.note}</p>

              {current.productId && (
                <Link to={`/shop/${current.productId}`} className="mt-4 inline-block">
                  <Button size="sm" variant="primary">
                    <span>View Product</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
