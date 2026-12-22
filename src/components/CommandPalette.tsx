'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Code2,
  CornerDownLeft,
  FileDown,
  Layers,
  Mail,
  Moon,
  Phone,
  Search,
  Sun,
} from 'lucide-react';
import { FEATURED_PROJECTS, PROFILE } from '@/data/portfolio';
import { scrollToSection } from './SmoothScroll';

export interface PaletteSection {
  href: string;
  label: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  sections: PaletteSection[];
  onOpenProject: (id: string) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

interface Command {
  id: string;
  group: 'Navigate' | 'Case studies' | 'Contact' | 'Settings';
  label: string;
  hint?: string;
  keywords: string;
  icon: React.ReactNode;
  run: () => void;
  external?: boolean;
}

/**
 * ⌘K command palette — the whole portfolio addressable from the keyboard.
 * Sections, case studies, contact actions and the theme switch in one surface.
 */
export function CommandPalette({
  open,
  onClose,
  sections,
  onOpenProject,
  theme,
  onToggleTheme,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const goTo = (href: string) => {
    onClose();
    // Let the overlay unmount (and Lenis resume) before the jump.
    window.setTimeout(() => scrollToSection(href), 60);
  };

  const commands = useMemo<Command[]>(() => {
    const nav: Command[] = sections.map((s) => ({
      id: `nav-${s.href}`,
      group: 'Navigate',
      label: s.label,
      hint: 'Section',
      keywords: `${s.label} section jump scroll`,
      icon: <CornerDownLeft className="h-3.5 w-3.5" />,
      run: () => goTo(s.href),
    }));

    const studies: Command[] = FEATURED_PROJECTS.map((p) => ({
      id: `project-${p.id}`,
      group: 'Case studies',
      label: p.title,
      hint: `${p.category} · ${p.year}`,
      keywords: `${p.title} ${p.subtitle} ${p.category} ${p.context} ${p.stack.join(' ')}`,
      icon: <Layers className="h-3.5 w-3.5" />,
      run: () => {
        onClose();
        window.setTimeout(() => onOpenProject(p.id), 60);
      },
    }));

    const contact: Command[] = [
      {
        id: 'copy-email',
        group: 'Contact',
        label: copied ? 'Email copied to clipboard' : `Copy email — ${PROFILE.email}`,
        keywords: 'copy email address mail contact reach',
        icon: copied ? <Check className="h-3.5 w-3.5" /> : <Mail className="h-3.5 w-3.5" />,
        run: () => {
          navigator.clipboard
            ?.writeText(PROFILE.email)
            .then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            })
            .catch(() => {
              window.location.href = `mailto:${PROFILE.email}`;
            });
        },
      },
      {
        id: 'resume',
        group: 'Contact',
        label: 'Download résumé (PDF)',
        keywords: 'resume cv pdf download curriculum',
        icon: <FileDown className="h-3.5 w-3.5" />,
        external: true,
        run: () => window.open(PROFILE.resumeUrl, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'call',
        group: 'Contact',
        label: `Call ${PROFILE.phone}`,
        keywords: 'phone call telephone number',
        icon: <Phone className="h-3.5 w-3.5" />,
        run: () => {
          window.location.href = `tel:${PROFILE.phoneHref}`;
        },
      },
      {
        id: 'github',
        group: 'Contact',
        label: 'Open GitHub',
        hint: PROFILE.githubHandle,
        keywords: 'github code repository source open',
        icon: <Code2 className="h-3.5 w-3.5" />,
        external: true,
        run: () => window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'linkedin',
        group: 'Contact',
        label: 'Open LinkedIn',
        keywords: 'linkedin profile network social',
        icon: <Briefcase className="h-3.5 w-3.5" />,
        external: true,
        run: () => window.open(PROFILE.linkedinUrl, '_blank', 'noopener,noreferrer'),
      },
    ];

    const settings: Command[] = [
      {
        id: 'theme',
        group: 'Settings',
        label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`,
        keywords: 'theme dark light mode appearance toggle colour color',
        icon: theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />,
        run: onToggleTheme,
      },
    ];

    return [...nav, ...studies, ...contact, ...settings];
    // `goTo` is stable enough for this surface; deps cover everything it reads.
  }, [sections, onOpenProject, onClose, theme, onToggleTheme, copied]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    const terms = q.split(/\s+/);
    return commands.filter((c) => {
      const haystack = `${c.label} ${c.hint ?? ''} ${c.keywords} ${c.group}`.toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }, [commands, query]);

  // Reset transient state each time the palette opens.
  useEffect(() => {
    if (!open) return;
    setQuery('');
    setCursor(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  // Lock the page behind the palette (SmoothScroll watches body overflow).
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${cursor}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [cursor, open, results.length]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => (results.length ? (c + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => (results.length ? (c - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      results[cursor]?.run();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  let lastGroup = '';

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[14vh] sm:pt-[18vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onKeyDown={onKeyDown}
            className="theme-surface relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--rule-strong)] bg-[var(--surface)] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.6)]"
          >
            <div className="flex items-center gap-3 border-b border-[var(--rule)] px-4">
              <Search className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sections, case studies, contact…"
                aria-label="Search commands"
                aria-controls="command-results"
                autoComplete="off"
                spellCheck={false}
                className="w-full bg-transparent py-4 text-[15px] text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)]"
              />
              <kbd className="hidden shrink-0 rounded border border-[var(--rule)] px-1.5 py-0.5 font-mono-label text-[10px] text-[var(--ink-muted)] sm:block">
                ESC
              </kbd>
            </div>

            <div
              id="command-results"
              ref={listRef}
              role="listbox"
              aria-label="Commands"
              className="thin-scroll max-h-[46vh] overflow-y-auto p-2"
            >
              {results.length === 0 && (
                <p className="px-3 py-8 text-center text-sm text-[var(--ink-muted)]">
                  Nothing matches “{query}”.
                </p>
              )}

              {results.map((cmd, idx) => {
                const showGroup = cmd.group !== lastGroup;
                lastGroup = cmd.group;
                const active = idx === cursor;
                return (
                  <div key={cmd.id}>
                    {showGroup && (
                      <p className="px-3 pb-1.5 pt-3 font-mono-label text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                        {cmd.group}
                      </p>
                    )}
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      data-index={idx}
                      onMouseMove={() => setCursor(idx)}
                      onClick={cmd.run}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                        active
                          ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                          : 'text-[var(--ink-soft)]'
                      }`}
                    >
                      <span
                        className={`shrink-0 ${active ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'}`}
                      >
                        {cmd.icon}
                      </span>
                      <span className="flex-1 truncate font-medium">{cmd.label}</span>
                      {cmd.hint && (
                        <span className="hidden shrink-0 font-mono-label text-[10px] text-[var(--ink-muted)] sm:block">
                          {cmd.hint}
                        </span>
                      )}
                      {cmd.external && (
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--rule)] bg-[var(--bg-alt)] px-4 py-2.5 font-mono-label text-[10px] text-[var(--ink-muted)]">
              <span className="flex items-center gap-3">
                <span>↑↓ navigate</span>
                <span>↵ select</span>
              </span>
              <span>{results.length} results</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
