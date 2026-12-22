'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { PROOF_METRICS } from '@/data/portfolio';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Splits "10k+/min" into ["", 10, "k+/min"] so only the number counts up. */
function splitValue(value: string): [string, number, string] {
  const match = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return [value, NaN, ''];
  return [match[1], Number(match[2]), match[3]];
}

function CountUp({ value, play }: { value: string; play: boolean }) {
  const [prefix, target, suffix] = splitValue(value);
  // Server-render the real figure so the numbers exist without JS and for
  // crawlers; the client rewinds to zero on mount (this band sits below the
  // fold, so the rewind is never visible) and counts up on first view.
  const [shown, setShown] = useState(target);

  useEffect(() => {
    if (Number.isNaN(target)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setShown(0);
  }, [target]);

  useEffect(() => {
    if (!play || Number.isNaN(target)) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) {
      setShown(target);
      return;
    }

    const duration = 1100;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // easeOutExpo — fast arrival, long settle
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -9 * t);
      setShown(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [play, target]);

  if (Number.isNaN(target)) return <>{value}</>;

  return (
    <>
      {prefix}
      <span className="tabular-nums">{shown}</span>
      {suffix}
    </>
  );
}

/**
 * Credibility band between the hero and the narrative — the four numbers a
 * hiring manager actually scans for, counted up once on first view.
 */
export function ProofMetrics() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  return (
    <section
      ref={ref}
      aria-label="Delivery record"
      className="theme-surface w-full border-t border-[var(--rule)] bg-[var(--bg)]"
    >
      <dl className="grid w-full grid-cols-2 gap-px bg-[var(--rule)] lg:grid-cols-4">
        {PROOF_METRICS.map((metric, idx) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 14 }}
            animate={inView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.55, delay: idx * 0.08, ease: EASE }}
            className="group theme-surface bg-[var(--bg)] px-6 py-9 transition-colors hover:bg-[var(--bg-alt)] md:px-12 lg:px-10 lg:py-12 xl:px-14"
          >
            <dd className="font-editorial text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium leading-none tracking-[-0.03em] text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
              <CountUp value={metric.value} play={inView} />
            </dd>
            <dt className="mt-3 max-w-[26ch] text-[13px] leading-[1.55] text-[var(--ink-muted)]">
              {metric.label}
            </dt>
          </motion.div>
        ))}
      </dl>
    </section>
  );
}
