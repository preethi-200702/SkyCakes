import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';

const STORY_PAGES = [
  {
    chapter: 'Chapter I',
    title: 'Morning Cloud Meringues',
    body: 'Every SkyCakes sponge begins at dawn with slow-whipped Swiss meringue and cultured creamery butter, creating a crumb that lifts rather than weighs.',
    image: '/images/skycakes/backgrounds/meringue-cloud-backdrop.jpg',
    alt: 'Pastel sky-blue and cream whipped buttercream swirls with meringue clouds',
    caption: 'Hand-piped cloud swirls & toasted meringue peaks',
  },
  {
    chapter: 'Chapter II',
    title: 'Citrus & Sunlit Tarts',
    body: 'Our pastry table balances airy sweetness with bright Meyer lemon curd, toasted Italian meringue, and delicate candied peel.',
    image: '/images/skycakes/collections/lemon-meringue-sky-tart.jpg',
    alt: 'Toasted meringue cloud tart with lemon curd and candied citrus peel on marble',
    caption: 'Small-batch seasonal tart craftsmanship',
  },
  {
    chapter: 'Chapter III',
    title: 'Botanical Sky Palettes',
    body: 'Rather than synthetic dyes, we steep butterfly pea blossoms, crushed orchard berries, and ceremonial matcha for gentle, painterly hues.',
    image: '/images/skycakes/cakes/blush-strawberry-chiffon.jpg',
    alt: 'Overhead view of a blush pink strawberry cream cake with meringue kisses',
    caption: 'Natural fruit and floral reductions',
  },
  {
    chapter: 'Chapter IV',
    title: 'The Custom Atelier',
    body: 'From intimate dinner tables to multi-tiered celebrations, each bespoke cake is frosted the morning of your gathering.',
    image: '/images/custom-cake-atelier.jpg',
    alt: 'SkyCakes pastry atelier workbench with meringue clouds and frosted tiered sponge cake',
    caption: 'Crafted to order in our studio kitchen',
  },
];

export function BookFlipStory() {
  const [pageIndex, setPageIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const turnPage = (nextIdx) => {
    const wrapped = (nextIdx + STORY_PAGES.length) % STORY_PAGES.length;
    setDirection(nextIdx >= pageIndex ? 1 : -1);
    setPageIndex(wrapped);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      turnPage(pageIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      turnPage(pageIndex - 1);
    }
  };

  const page = STORY_PAGES[pageIndex];

  return (
    <section
      aria-label="SkyCakes Atelier Lookbook"
      onKeyDown={handleKeyDown}
      className="border-t border-sky-900/8 bg-cloud-50 py-20 sm:py-28"
    >
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            eyebrow="Book Flip — Atelier Lookbook"
            title="Turn the pages of our craft."
            subtitle="Explore the techniques, textures, and natural ingredients behind every SkyCakes creation."
          />

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous story page"
              onClick={() => turnPage(pageIndex - 1)}
              className="liquid-glass flex h-11 w-11 items-center justify-center rounded-full text-sky-900 transition-transform hover:scale-105 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="min-w-16 text-center font-mono text-xs font-semibold text-sky-900/70">
              0{pageIndex + 1} / 0{STORY_PAGES.length}
            </span>
            <button
              type="button"
              aria-label="Next story page"
              onClick={() => turnPage(pageIndex + 1)}
              className="liquid-glass flex h-11 w-11 items-center justify-center rounded-full text-sky-900 transition-transform hover:scale-105 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 3D Perspective Book Spread */}
        <div className="mt-12" style={{ perspective: '1400px' }}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.article
              key={page.chapter}
              custom={direction}
              initial={{
                opacity: 0,
                rotateY: direction > 0 ? 18 : -18,
                scale: 0.98,
              }}
              animate={{
                opacity: 1,
                rotateY: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                rotateY: direction > 0 ? -18 : 18,
                scale: 0.98,
              }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="liquid-glass grid overflow-hidden shadow-cloud lg:grid-cols-12"
            >
              {/* Left Page — Imagery */}
              <div className="relative aspect-[4/3] overflow-hidden bg-sky-50 lg:col-span-6 lg:aspect-auto lg:min-h-[380px]">
                <img
                  src={page.image}
                  alt={page.alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-sky-900/65 to-transparent px-6 py-4">
                  <p className="text-xs font-medium tracking-wide text-cloud-50">
                    {page.caption}
                  </p>
                </div>
              </div>

              {/* Right Page — Editorial Story */}
              <div className="flex flex-col justify-between p-8 sm:p-12 lg:col-span-6">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
                    <BookOpen className="h-4 w-4 text-gold-400" />
                    <span>{page.chapter}</span>
                  </div>
                  <h3 className="mt-4 font-display text-3xl font-medium text-sky-900 sm:text-4xl">
                    {page.title}
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-sky-900/75">
                    {page.body}
                  </p>
                </div>

                {/* Page Dots */}
                <div className="mt-8 flex items-center gap-2 border-t border-sky-900/10 pt-5">
                  {STORY_PAGES.map((item, idx) => (
                    <button
                      key={item.chapter}
                      type="button"
                      aria-label={`Go to ${item.chapter}`}
                      onClick={() => turnPage(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === pageIndex ? 'w-8 bg-sky-700' : 'w-2 bg-sky-900/20 hover:bg-sky-900/40'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </Container>
    </section>
  );
}
