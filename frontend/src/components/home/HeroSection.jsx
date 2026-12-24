import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Container } from '../ui/Container';
import { Button } from '../ui/Button';

export function HeroSection() {
  const heroRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 24,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
      });

      gsap.from('.hero-image-frame', {
        y: 28,
        opacity: 0,
        duration: 1.05,
        delay: 0.2,
        ease: 'power3.out',
      });

      gsap.to('.cloud-drift-slow', {
        y: -12,
        x: 10,
        duration: 5.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('.cloud-drift-alt', {
        y: 10,
        x: -12,
        duration: 6.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="bg-sky-horizon relative overflow-hidden pt-10 pb-20 sm:pt-14 sm:pb-28 lg:pt-20 lg:pb-32"
    >
      {/* Gentle decorative sky clouds */}
      <div
        aria-hidden="true"
        className="cloud-drift-slow pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-sky-200/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="cloud-drift-alt pointer-events-none absolute top-1/3 -right-28 h-96 w-96 rounded-full bg-blush-100/70 blur-3xl"
      />

      <Container className="relative">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Editorial Copy */}
          <div className="lg:col-span-6">
            <div className="hero-stagger inline-flex items-center gap-2 border border-sky-900/12 bg-white/60 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-sky-700 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-gold-400" strokeWidth={1.8} />
              <span>Artisan Sky-Inspired Patisserie</span>
            </div>

            <h1 className="hero-stagger mt-6 font-display text-5xl font-medium leading-[1.06] tracking-tight text-sky-900 sm:text-6xl lg:text-[4.25rem]">
              Confections whipped from{' '}
              <span className="italic text-sky-700">morning clouds.</span>
            </h1>

            <p className="hero-stagger mt-6 max-w-lg text-base leading-relaxed text-sky-900/75 sm:text-lg">
              SkyCakes pairs airy European sponge techniques with pastel sky palettes,
              delicate botanicals, and unhurried craftsmanship for moments worth savoring.
            </p>

            <div className="hero-stagger mt-9 flex flex-wrap items-center gap-4">
              <Link to="/shop">
                <Button variant="primary" size="lg">
                  <span>Shop Now</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Button href="#about" variant="secondary" size="lg">
                Explore Our Craft
              </Button>
            </div>
          </div>

          {/* Hero Cake Composition */}
          <div className="lg:col-span-6">
            <div className="hero-image-frame relative mx-auto max-w-lg lg:max-w-none">
              {/* Subtle offset editorial frame */}
              <div
                aria-hidden="true"
                className="absolute -top-4 -right-4 bottom-4 left-4 border border-gold-400/40 rounded-t-[160px]"
              />
              <div className="relative overflow-hidden rounded-t-[160px] border border-sky-900/10 bg-cloud-100 shadow-cloud">
                <img
                  src="/images/hero-cloud-cake.jpg"
                  alt="A two-tier pastel sky-blue and cream buttercream cake topped with spun sugar clouds and fresh figs"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
