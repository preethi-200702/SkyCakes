import { motion } from 'framer-motion';
import { Wind, Feather, Sparkles } from 'lucide-react';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';

const PILLARS = [
  {
    icon: Wind,
    title: 'Air-Whipped Sponges',
    description:
      'Every tier begins with slow-folded meringue and cultured butter for a crumb as light as morning mist.',
  },
  {
    icon: Feather,
    title: 'Sky-Inspired Palettes',
    description:
      'Tinted naturally with butterfly pea flower, berry reductions, and toasted vanilla bean—never harsh dyes.',
  },
  {
    icon: Sparkles,
    title: 'Botanical Finishes',
    description:
      'Finished by hand with spun sugar wisps, edible blossoms, and seasonal orchard fruit.',
  },
];

export function BrandIntro() {
  return (
    <section
      id="about"
      className="relative border-t border-sky-900/8 bg-gradient-to-b from-sky-50/60 to-cloud-50 py-24 sm:py-28"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-5"
          >
            <SectionHeader
              eyebrow="The SkyCakes Philosophy"
              title="Baking with the quiet lightness of open sky."
              subtitle="We believe celebration cakes should feel joyful rather than heavy. From our quiet studio kitchen, each bake balances crisp textures, gentle sweetness, and dreamy visual poise."
            />
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-3 lg:col-span-7">
            {PILLARS.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <motion.article
                  key={pillar.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: index * 0.1 }}
                  className="flex flex-col justify-between border border-sky-900/10 bg-white/75 p-6 shadow-soft"
                >
                  <div>
                    <div className="inline-flex h-10 w-10 items-center justify-center border border-sky-900/10 bg-sky-50 text-sky-700">
                      <Icon className="h-5 w-5" strokeWidth={1.5} />
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-medium text-sky-900">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-sky-900/70">
                      {pillar.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
