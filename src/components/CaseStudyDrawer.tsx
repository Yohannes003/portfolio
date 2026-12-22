'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Code2, Globe, X } from 'lucide-react';
import type { ProjectItem } from '@/data/portfolio';
import { ArchitectureDiagram } from './ArchitectureDiagram';

interface CaseStudyDrawerProps {
  project: ProjectItem | null;
  total: number;
  position: number;
  nextTitle: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function CaseStudyDrawer({
  project,
  total,
  position,
  nextTitle,
  onClose,
  onPrev,
  onNext,
}: CaseStudyDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  const open = Boolean(project);

  useEffect(() => {
    if (!open) return;

    restoreRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'ArrowRight') {
        onNext();
        return;
      }
      if (e.key === 'ArrowLeft') {
        onPrev();
        return;
      }
      // Keep focus inside the panel while it owns the screen.
      if (e.key === 'Tab' && panelRef.current) {
        const nodes = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
        ).filter((el) => el.offsetParent !== null);
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      restoreRef.current?.focus?.();
    };
  }, [open, onClose, onNext, onPrev]);

  // Stepping between projects should start each study from the top.
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [project?.id]);

  return (
    <AnimatePresence>
      {project && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-project-title"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <motion.button
            type="button"
            tabIndex={-1}
            aria-label="Close case study"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />

          <motion.div
            ref={panelRef}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="theme-surface relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl"
          >
            <div className="theme-surface z-20 flex items-center justify-between border-b border-[var(--rule)] bg-[var(--surface)]/92 px-6 py-4 backdrop-blur-md sm:px-9">
              <div className="flex items-center gap-3 font-mono-label text-xs text-[var(--ink-muted)]">
                <span className="rounded-full border border-[var(--rule)] px-2 py-0.5 text-[10px] tracking-[0.1em] text-[var(--accent)]">
                  {String(position).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
                <span>
                  {project.category} · {project.year}
                </span>
              </div>

              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--rule)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              ref={bodyRef}
              className="thin-scroll flex-1 space-y-8 overflow-y-auto px-6 py-8 sm:px-9"
            >
              <div>
                <p className="font-mono-label text-xs text-[var(--ink-muted)]">
                  {project.role} · {project.context}
                </p>
                <h2
                  id="drawer-project-title"
                  className="mt-2 font-editorial text-3xl font-medium tracking-[-0.025em] text-[var(--ink)] sm:text-4xl"
                >
                  {project.title}
                </h2>
                <p className="mt-1.5 font-editorial text-xl italic text-[var(--accent)]">
                  {project.subtitle}
                </p>
              </div>

              <div className="overflow-hidden rounded-xl border border-[var(--rule)] bg-[var(--frame-bg)] p-1.5">
                <motion.div
                  key={project.id}
                  initial={{ scale: 1.04, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="relative aspect-[16/10] w-full overflow-hidden rounded-lg"
                >
                  <Image
                    src={project.image}
                    alt={project.imageAlt}
                    fill
                    sizes="(max-width: 672px) 100vw, 672px"
                    className="object-cover"
                  />
                </motion.div>
              </div>

              {/* Headline outcome, stated before the prose */}
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-y border-[var(--rule)] py-5">
                <span className="font-editorial text-3xl font-medium leading-none tracking-[-0.03em] text-[var(--accent)]">
                  {project.metric}
                </span>
                <span className="font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  {project.metricLabel}
                </span>
              </div>

              <p className="text-[15px] leading-[1.75] text-[var(--ink-soft)]">{project.overview}</p>

              <div className="border-t border-[var(--rule)] pt-6">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  What I Built
                </h3>
                <ul className="mt-4 space-y-3 text-sm leading-[1.7] text-[var(--ink-soft)]">
                  {project.highlights.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span
                        className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  Architecture Overview
                </h3>
                <ArchitectureDiagram id={project.diagram} />
                <ul className="mt-4 divide-y divide-[var(--rule)] border-y border-[var(--rule)] text-sm text-[var(--ink-soft)]">
                  {project.architecture.map((line) => (
                    <li key={line} className="py-3 leading-[1.6]">
                      {line}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  Technologies
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[var(--rule)] bg-[var(--bg-alt)] px-3 py-1 font-mono-label text-[11px] text-[var(--ink-soft)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {(project.liveUrl || project.repoUrl) && (
                <div className="flex flex-wrap gap-3 border-t border-[var(--rule)] pt-6">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 text-xs font-semibold text-[var(--bg)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>View live</span>
                    </a>
                  )}
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--rule-strong)] px-5 py-2.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      <span>Source</span>
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="theme-surface flex items-center justify-between gap-4 border-t border-[var(--rule)] bg-[var(--bg-alt)] px-6 py-4 sm:px-9">
              <button
                type="button"
                onClick={onPrev}
                className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={onNext}
                className="group inline-flex min-w-0 items-center gap-2 text-xs font-semibold text-[var(--accent)] transition-opacity hover:opacity-75"
              >
                <span className="truncate">
                  Next — <span className="font-normal">{nextTitle}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
