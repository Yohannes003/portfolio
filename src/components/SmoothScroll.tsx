'use client';

import { useEffect, type ReactNode } from 'react';
import Lenis from 'lenis';

let instance: Lenis | null = null;

/**
 * Scroll to a section by selector. Routed through Lenis when it is running so
 * programmatic jumps share the same inertia as the wheel; falls back to the
 * native API under reduced motion or before Lenis mounts.
 */
export function scrollToSection(selector: string) {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return;
  if (instance) {
    instance.scrollTo(el, { offset: -72, duration: 1 });
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/** Smooth inertial scrolling across the entire portfolio (respects reduced motion & modal locks). */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.5,
    });

    instance = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    // Pause Lenis cleanly when drawer opens (body overflow hidden)
    const mo = new MutationObserver(() => {
      if (document.body.style.overflow === 'hidden') lenis.stop();
      else lenis.start();
    });
    mo.observe(document.body, { attributes: true, attributeFilter: ['style'] });

    return () => {
      mo.disconnect();
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      instance = null;
    };
  }, []);

  return <>{children}</>;
}
