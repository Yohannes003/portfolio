'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { EXPERIENCE } from '@/data/portfolio';
import { RevealHeading } from './RevealHeading';

const EASE = [0.22, 1, 0.36, 1] as const;

function StackTags({ stack }: { stack: readonly string[] }) {
  return (
    <div className="mt-5 flex flex-wrap gap-1.5">
      {stack.map((tech) => (
        <span
          key={tech}
          className="theme-surface rounded-full border border-[var(--rule)] bg-[var(--surface)] px-2.5 py-0.5 font-mono-label text-[11px] text-[var(--ink-soft)]"
        >
          {tech}
        </span>
      ))}
    </div>
  );
}

function Detail({ job }: { job: (typeof EXPERIENCE)[number] }) {
  return (
    <>
      <p className="font-mono-label text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
        {job.period} · {job.location} · {job.type}
      </p>
      <h3 className="mt-3 font-editorial text-2xl font-medium tracking-[-0.02em] text-[var(--ink)] sm:text-3xl">
        {job.company}
      </h3>
      <p className="mt-1 text-sm font-medium text-[var(--accent)]">{job.role}</p>
      <p className="mt-5 max-w-[72ch] text-[15px] leading-[1.75] text-[var(--ink-soft)]">
        {job.summary}
      </p>
      <ul className="mt-5 space-y-3 text-sm leading-[1.7] text-[var(--ink-soft)]">
        {job.highlights.map((bullet) => (
          <li key={bullet} className="flex gap-3">
            <span
              className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
              aria-hidden="true"
            />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>
      <StackTags stack={job.stack} />
    </>
  );
}

/**
 * Master–detail experience.
 *
 * Desktop: a constant-height list of roles on the left, details pinned on the
 * right. Hovering (or focusing) a role swaps the panel — because the list rows
 * never change size, nothing moves under the cursor. An inline accordion that
 * expands on hover cannot be made stable: opening a row collapses a taller one
 * above it, the list shrinks, the pointer is orphaned, and it oscillates.
 *
 * Touch and small screens get a plain click-to-toggle accordion instead, since
 * hover does not exist there.
 */
export function ExperienceSection() {
  const [pinned, setPinned] = useState(2); // INSA
  const [hovered, setHovered] = useState<number | null>(null);
  const [openMobile, setOpenMobile] = useState<number>(2);
  const canHover = useRef(false);
  const timer = useRef<number | null>(null);

  const active = hovered ?? pinned;

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const apply = () => {
      canHover.current = mq.matches;
      if (!mq.matches) setHovered(null);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => {
      mq.removeEventListener('change', apply);
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  // Short dwell before switching, so sweeping across the list on the way
  // elsewhere doesn't flicker through every role.
  const preview = (idx: number | null) => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    if (idx === null) {
      setHovered(null);
      return;
    }
    timer.current = window.setTimeout(() => setHovered(idx), 90);
  };

  return (
    <section
      id="experience"
      className="theme-surface scroll-mt-16 w-full border-t border-[var(--rule)] bg-[var(--bg)] py-28 lg:py-36"
    >
      <div className="w-full px-6 md:px-12 lg:px-16 xl:px-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="max-w-[60ch]"
        >
          <p className="mb-4 flex items-center gap-3 font-mono-label text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            <span className="text-[var(--accent)]">03</span>
            <span className="h-px w-8 bg-[var(--rule-strong)]" aria-hidden="true" />
            <span>Experience</span>
          </p>
          <RevealHeading className="font-editorial text-[clamp(2.1rem,3.8vw,3.2rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
            Where I&rsquo;ve shipped
          </RevealHeading>
          <p className="mt-5 text-sm leading-[1.72] text-[var(--ink-soft)]">
            Roles across remote engineering contracts, national intelligence infrastructure, and
            multi-hospital production platforms.
          </p>
        </motion.div>

        {/* ── Desktop: master list + pinned detail ───────────────────────── */}
        <div className="mt-14 hidden gap-12 lg:grid lg:grid-cols-[minmax(290px,340px)_1fr] xl:gap-16">
          <ul
            className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]"
            onMouseLeave={() => preview(null)}
          >
            {EXPERIENCE.map((job, idx) => {
              const isActive = active === idx;
              return (
                <li key={`${job.company}-${job.period}`}>
                  <button
                    type="button"
                    onMouseEnter={() => canHover.current && preview(idx)}
                    onFocus={() => preview(idx)}
                    onClick={() => setPinned(idx)}
                    aria-current={isActive ? 'true' : undefined}
                    className="relative block w-full py-5 pl-5 pr-3 text-left transition-colors duration-300 hover:bg-[var(--surface)]/50"
                  >
                    <AnimatePresence>
                      {isActive && (
                        <motion.span
                          layoutId="experienceMarker"
                          transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                          aria-hidden="true"
                          className="absolute inset-y-3 left-0 w-[2px] rounded-full bg-[var(--accent)]"
                        />
                      )}
                    </AnimatePresence>

                    <p className="font-mono-label text-[11px] text-[var(--ink-muted)]">
                      {job.period}
                    </p>
                    <p
                      className={`mt-1 font-editorial text-lg font-medium transition-colors duration-300 ${
                        isActive ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
                      }`}
                    >
                      {job.company}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">{job.role}</p>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Fixed-height stage: the panel never resizes the list beside it */}
          <div className="relative min-h-[460px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.34, ease: EASE }}
                className="theme-surface rounded-2xl border border-[var(--rule)] bg-[var(--bg-alt)] p-8 xl:p-10"
              >
                <Detail job={EXPERIENCE[active]} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* ── Touch & small screens: plain accordion ─────────────────────── */}
        <div className="mt-12 divide-y divide-[var(--rule)] border-y border-[var(--rule)] lg:hidden">
          {EXPERIENCE.map((job, idx) => {
            const isOpen = openMobile === idx;
            return (
              <article key={`${job.company}-${job.period}-m`} className="py-6">
                <button
                  type="button"
                  onClick={() => setOpenMobile(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start justify-between gap-4 text-left"
                >
                  <span>
                    <span className="block font-mono-label text-[11px] text-[var(--ink-muted)]">
                      {job.period} · {job.type}
                    </span>
                    <span className="mt-1 block font-editorial text-xl font-medium text-[var(--ink)]">
                      {job.company}
                    </span>
                    <span className="mt-0.5 block text-sm font-medium text-[var(--accent)]">
                      {job.role}
                    </span>
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--rule-strong)] text-[var(--ink)]"
                  >
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.36, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="pt-5">
                        <p className="text-[15px] leading-[1.72] text-[var(--ink-soft)]">
                          {job.summary}
                        </p>
                        <ul className="mt-4 space-y-2.5 text-sm leading-[1.7] text-[var(--ink-soft)]">
                          {job.highlights.map((bullet) => (
                            <li key={bullet} className="flex gap-3">
                              <span
                                className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                                aria-hidden="true"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                        <StackTags stack={job.stack} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
