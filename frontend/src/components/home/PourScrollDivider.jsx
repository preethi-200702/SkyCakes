import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * PourScrollDivider — Cream & Chocolate scroll-triggered SVG pour transition.
 * Automatically renders static when prefers-reduced-motion is enabled.
 */
export function PourScrollDivider({ variant = 'cream', className = '' }) {
  const wrapperRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.pour-wave-layer',
        { y: -18, scaleY: 0.72, transformOrigin: 'top center' },
        {
          y: 0,
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: 'top 90%',
            end: 'bottom 45%',
            scrub: 0.8,
          },
        }
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const isChocolate = variant === 'chocolate';

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className={`relative -mt-1 w-full overflow-hidden leading-none ${className}`}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pour-wave-layer block h-16 w-full sm:h-24"
      >
        <defs>
          <linearGradient id={`pour-grad-${variant}`} x1="0%" y1="0%" x2="100%" y2="0%">
            {isChocolate ? (
              <>
                <stop offset="0%" stopColor="#4a2c24" stopOpacity="0.16" />
                <stop offset="50%" stopColor="#6f4638" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#c8a260" stopOpacity="0.16" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#dfeef9" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#f8e8e4" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#bbddf2" stopOpacity="0.8" />
              </>
            )}
          </linearGradient>
        </defs>
        <path
          d="M0,0 L1440,0 L1440,42 C1280,98 1120,18 960,64 C800,110 640,24 480,74 C320,120 160,32 0,68 Z"
          fill={`url(#pour-grad-${variant})`}
        />
        <path
          d="M0,0 L1440,0 L1440,24 C1260,68 1080,8 900,44 C720,80 540,14 360,52 C180,88 80,22 0,44 Z"
          fill="#fbf9f6"
          fillOpacity="0.7"
        />
      </svg>
    </div>
  );
}
