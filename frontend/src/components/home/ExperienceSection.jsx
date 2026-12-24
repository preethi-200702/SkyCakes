import { motion } from 'framer-motion';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';
import { Button } from '../ui/Button';

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Share Your Occasion',
    detail: 'Tell us your palette, guest count, and flavour mood—from intimate gatherings to tiered celebrations.',
  },
  {
    step: '02',
    title: 'Flavour & Sketch Pairing',
    detail: 'Our pastry chefs pair seasonal sponge profiles with bespoke cloud-inspired silhouettes.',
  },
  {
    step: '03',
    title: 'Hand-Finished & Delivered',
    detail: 'Frosted the morning of your event and delivered chilled for peak texture and poise.',
  },
];

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="border-t border-sky-900/8 bg-cloud-100/50 py-24 sm:py-28"
    >
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Atelier Photography */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden border border-sky-900/10 bg-white p-3 shadow-cloud">
              <img
                src="/images/custom-cake-atelier.jpg"
                alt="SkyCakes pastry atelier workbench with meringue clouds, pastel frosting bowls, and a hand-frosted tiered sponge cake"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </motion.div>

          {/* Custom Cake Experience */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <SectionHeader
              eyebrow="Bespoke Atelier"
              title="Custom cakes designed around your sky."
              subtitle="Whether it is a wedding centerpiece or a quiet Sunday table, we craft custom cakes tailored to your story."
            />

            <ol className="mt-8 divide-y divide-sky-900/10 border-y border-sky-900/10">
              {JOURNEY_STEPS.map((item) => (
                <li key={item.step} className="flex gap-5 py-5">
                  <span className="font-display text-2xl font-semibold text-sky-700">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-medium text-sky-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-sky-900/70">
                      {item.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-8">
              <Button href="#contact" variant="primary">
                Inquire About Custom Orders
              </Button>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
