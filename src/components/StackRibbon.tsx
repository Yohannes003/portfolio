'use client';

import { CORE_STACK } from '@/data/portfolio';

/**
 * Continuous core-stack ribbon. The list is duplicated once and the track is
 * translated by exactly -50%, so the seam is invisible and the loop never
 * jumps. Pauses on hover; CSS handles reduced motion.
 */
export function StackRibbon() {
  const lane = [...CORE_STACK, ...CORE_STACK];

  return (
    <div
      className="group relative w-full overflow-hidden border-y border-[var(--rule)] py-5"
      aria-hidden="true"
    >
      <div className="marquee-track flex w-max items-center gap-10 group-hover:[animation-play-state:paused]">
        {lane.map((item, idx) => (
          <span key={`${item}-${idx}`} className="flex shrink-0 items-center gap-10">
            <span className="font-editorial text-xl font-medium tracking-[-0.015em] text-[var(--ink-muted)] transition-colors duration-300 hover:text-[var(--accent)] sm:text-2xl">
              {item}
            </span>
            <span className="h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]/50" />
          </span>
        ))}
      </div>

      {/* Fade the ribbon into the page edges instead of cutting it off */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[var(--bg)] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[var(--bg)] to-transparent" />
    </div>
  );
}
