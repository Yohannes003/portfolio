'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '@/data/portfolio';

interface HorizontalGalleryProps {
  projects: ProjectItem[];
  onSelect: (id: string) => void;
}

const PLATE_SIZES =
  '(max-width: 640px) 84vw, (max-width: 1024px) 70vw, (max-width: 1280px) 54vw, 48vw';

function GalleryPlate({
  project,
  index,
  total,
  priority,
  onSelect,
}: {
  project: ProjectItem;
  index: number;
  total: number;
  priority: boolean;
  onSelect: (id: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-4, 4]), {
    stiffness: 200,
    damping: 22,
  });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [3, -3]), {
    stiffness: 200,
    damping: 22,
  });
  const sheenX = useTransform(mx, [-0.5, 0.5], ['0%', '100%']);
  const sheenY = useTransform(my, [-0.5, 0.5], ['0%', '100%']);
  // Hoisted out of JSX — a hook may never be called inside a style prop.
  const sheen = useMotionTemplate`radial-gradient(380px circle at ${sheenX} ${sheenY}, rgba(255,255,255,0.22), transparent 62%)`;
  // Artwork drifts against the plate, so the frame reads as a window rather
  // than a sticker. Kept small — 12px of travel at the extremes.
  const imageX = useSpring(useTransform(mx, [-0.5, 0.5], [12, -12]), {
    stiffness: 150,
    damping: 24,
  });
  const imageY = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), {
    stiffness: 150,
    damping: 24,
  });

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
    setHovered(false);
  };

  return (
    <article
      style={{ perspective: 1100 }}
      className="flex w-[84vw] shrink-0 snap-center flex-col gap-5 sm:w-[70vw] lg:w-[54vw] xl:w-[48vw]"
    >
      <motion.button
        type="button"
        onClick={() => onSelect(project.id)}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        onBlur={handleLeave}
        aria-label={`Open the ${project.title} case study`}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          boxShadow: 'var(--shadow)',
        }}
        className="theme-surface group relative block w-full overflow-hidden rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-2 text-left transition-colors hover:border-[var(--accent)]/60 sm:p-2.5"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[var(--frame-bg)]">
          <motion.div style={{ x: imageX, y: imageY }} className="absolute -inset-4">
            <Image
              src={project.image}
              alt={project.imageAlt}
              fill
              sizes={PLATE_SIZES}
              priority={priority}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
            />
          </motion.div>

          <motion.div
            aria-hidden="true"
            style={{ opacity: hovered ? 1 : 0, background: sheen }}
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          />

          {/* Index + headline metric, legible over any plate artwork */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/60 via-black/15 to-transparent p-4 sm:p-5">
            <span className="font-mono-label text-[11px] font-medium tracking-[0.14em] text-white/80">
              {project.number} / {String(total).padStart(2, '0')}
            </span>
            <span className="flex items-baseline gap-2 text-right">
              <span className="font-editorial text-lg font-medium leading-none text-white sm:text-xl">
                {project.metric}
              </span>
              <span className="font-mono-label text-[10px] uppercase tracking-[0.1em] text-white/70">
                {project.metricLabel}
              </span>
            </span>
          </div>
        </div>
      </motion.button>

      <div className="flex flex-col justify-between gap-4 px-1 sm:flex-row sm:items-end">
        <div className="max-w-[46ch]">
          <p className="font-mono-label text-[11px] text-[var(--ink-muted)]">
            {project.category} · {project.context} · {project.year}
          </p>
          <h3 className="mt-1.5 font-editorial text-2xl font-medium tracking-[-0.02em] text-[var(--ink)] sm:text-3xl">
            {project.title}
          </h3>
          <p className="mt-1.5 text-sm leading-[1.6] text-[var(--ink-soft)]">{project.summary}</p>
        </div>

        <button
          type="button"
          onClick={() => onSelect(project.id)}
          className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[var(--rule-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] sm:self-end"
        >
          <span>Read case study</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </div>
      <span className="sr-only">Index {index + 1} of {total}</span>
    </article>
  );
}

/**
 * Pinned horizontal gallery: on desktop, vertical scroll glides the plate track
 * sideways beneath a sticky stage; tablet and mobile fall back to native snap
 * scrolling. Plates hidden by the breakpoint never download their image, since
 * `next/image` lazy-loads and a `display:none` plate never intersects.
 */
export function HorizontalGallery({ projects, onSelect }: HorizontalGalleryProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxShiftPx, setMaxShiftPx] = useState(0);

  useEffect(() => {
    const calc = () => {
      const track = trackRef.current;
      if (!track) return;
      setMaxShiftPx(Math.max(0, track.scrollWidth - window.innerWidth));
    };
    calc();
    const ro = new ResizeObserver(calc);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener('resize', calc);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', calc);
    };
  }, [projects.length]);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    restDelta: 0.001,
  });

  const x = useTransform(smoothProgress, [0, 1], [0, -maxShiftPx]);
  const railWidth = useTransform(smoothProgress, [0, 1], ['6%', '100%']);
  const scrollHeightVh = maxShiftPx > 0 ? Math.max(190, projects.length * 56) : 95;

  return (
    <>
      {/* Desktop pinned horizontal stage */}
      <div
        ref={wrapperRef}
        className="relative hidden lg:block"
        style={{ height: `${scrollHeightVh}vh` }}
      >
        <div className="sticky top-0 flex h-screen w-full flex-col justify-center overflow-hidden pt-16">
          <motion.div
            ref={trackRef}
            style={{ x }}
            className="flex w-max items-stretch gap-12 px-16 xl:px-20"
          >
            {projects.map((project, idx) => (
              <GalleryPlate
                key={project.id}
                project={project}
                index={idx}
                total={projects.length}
                priority={idx === 0}
                onSelect={onSelect}
              />
            ))}
          </motion.div>

          {/* Track position rail — tells the visitor the sideways drift is deliberate */}
          {maxShiftPx > 0 && (
            <div className="pointer-events-none absolute inset-x-16 bottom-10 flex items-center gap-4 xl:inset-x-20">
              <span className="font-mono-label text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                Scroll to pan
              </span>
              <div className="h-px flex-1 bg-[var(--rule)]">
                <motion.div style={{ width: railWidth }} className="h-px bg-[var(--accent)]" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tablet & mobile swipe gallery */}
      <div className="thin-scroll flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-8 pt-6 md:px-12 lg:hidden">
        {projects.map((project, idx) => (
          <GalleryPlate
            key={project.id}
            project={project}
            index={idx}
            total={projects.length}
            priority={false}
            onSelect={onSelect}
          />
        ))}
      </div>
    </>
  );
}
