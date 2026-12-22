'use client';

import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { PROCESS } from '@/data/portfolio';
import { RevealHeading } from './RevealHeading';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * How the work runs — four steps drawn straight out of the delivery record,
 * tracked by a scroll-driven spine so the reader always knows how far through
 * the argument they are.
 */
export function ProcessSection() {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 72%', 'end 68%'],
  });
  const spine = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });
  const spineScale = useTransform(spine, [0, 1], [0, 1]);

  return (
    <section
      id="process"
      className="theme-surface scroll-mt-16 w-full border-t border-[var(--rule)] bg-[var(--bg-alt)] py-28 lg:py-36"
    >
      <div className="grid w-full gap-14 px-6 md:px-12 lg:grid-cols-[340px_1fr] lg:gap-20 lg:px-16 xl:px-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="lg:sticky lg:top-28 lg:self-start"
        >
          <p className="mb-4 flex items-center gap-3 font-mono-label text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            <span className="text-[var(--accent)]">02</span>
            <span className="h-px w-8 bg-[var(--rule-strong)]" aria-hidden="true" />
            <span>Process</span>
          </p>
          <RevealHeading className="font-editorial text-[clamp(2.1rem,3.8vw,3.2rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
            How I work
          </RevealHeading>
          <p className="mt-5 max-w-[42ch] text-sm leading-[1.72] text-[var(--ink-soft)]">
            The same four moves on every system I take on, whether it serves five hospitals or one
            analyst.
          </p>
        </motion.div>

        <ol ref={listRef} className="relative">
          {/* Scroll-tracked spine */}
          <div
            aria-hidden="true"
            className="absolute left-[19px] top-2 hidden h-[calc(100%-1rem)] w-px bg-[var(--rule)] sm:block"
          >
            <motion.div
              style={{ scaleY: spineScale }}
              className="h-full w-px origin-top bg-[var(--accent)]"
            />
          </div>

          {PROCESS.map((item, idx) => (
            <motion.li
              key={item.step}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.6, delay: idx * 0.07, ease: EASE }}
              className="group relative pb-12 last:pb-0 sm:pl-16"
            >
              <span className="theme-surface absolute left-0 top-0 hidden h-10 w-10 items-center justify-center rounded-full border border-[var(--rule-strong)] bg-[var(--bg-alt)] font-mono-label text-[11px] text-[var(--ink-muted)] transition-colors duration-300 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)] sm:inline-flex">
                {item.step}
              </span>

              <h3 className="font-editorial text-xl font-medium tracking-[-0.015em] text-[var(--ink)] sm:text-2xl">
                <span className="font-mono-label mr-3 text-[11px] text-[var(--accent)] sm:hidden">
                  {item.step}
                </span>
                {item.title}
              </h3>
              <p className="mt-3 max-w-[70ch] text-[15px] leading-[1.75] text-[var(--ink-soft)]">
                {item.body}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {item.markers.map((marker) => (
                  <span
                    key={marker}
                    className="theme-surface rounded-full border border-[var(--rule)] bg-[var(--surface)] px-2.5 py-0.5 font-mono-label text-[11px] text-[var(--ink-muted)]"
                  >
                    {marker}
                  </span>
                ))}
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
