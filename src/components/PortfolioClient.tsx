'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Command,
  Copy,
  FileDown,
  Mail,
  Menu,
  Moon,
  Phone,
  Sun,
  X,
} from 'lucide-react';
import {
  ARCHIVE_PROJECTS,
  ENGAGEMENT,
  FEATURED_PROJECTS,
  PROFILE,
  PROJECT_CATEGORIES,
  SKILL_GROUPS,
  type ProjectCategory,
} from '@/data/portfolio';
import { useActiveSection } from '@/hooks/useActiveSection';
import { CaseStudyDrawer } from './CaseStudyDrawer';
import { CommandPalette } from './CommandPalette';
import { ExperienceSection } from './ExperienceSection';
import { HorizontalGallery } from './HorizontalGallery';
import { MagneticButton } from './MagneticButton';
import { ProcessSection } from './ProcessSection';
import { ProofMetrics } from './ProofMetrics';
import { RevealHeading } from './RevealHeading';
import { StackRibbon } from './StackRibbon';
import { ScrollRevealText } from './ScrollRevealText';
import { SignalParticles } from './SignalParticles';
import { SmoothScroll } from './SmoothScroll';
import { SpotlightCard } from './SpotlightCard';

const NAV_ITEMS = [
  { href: '#about', id: 'about', label: 'About', chapter: '01' },
  { href: '#process', id: 'process', label: 'Process', chapter: '02' },
  { href: '#experience', id: 'experience', label: 'Experience', chapter: '03' },
  { href: '#projects', id: 'projects', label: 'Projects', chapter: '04' },
  { href: '#skills', id: 'skills', label: 'Skills', chapter: '05' },
  { href: '#contact', id: 'contact', label: 'Contact', chapter: '06' },
];

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

const EASE = [0.22, 1, 0.36, 1] as const;

export function PortfolioClient() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [addisTime, setAddisTime] = useState('');
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const activeSection = useActiveSection(SECTION_IDS);

  const { scrollYProgress: pageProgress } = useScroll();
  const readingProgress = useSpring(pageProgress, {
    stiffness: 140,
    damping: 30,
    restDelta: 0.001,
  });

  const heroRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroWordY = useTransform(heroScroll, [0, 1], [0, 84]);
  const heroWordScale = useTransform(heroScroll, [0, 1], [1, 0.93]);
  const heroCopyY = useTransform(heroScroll, [0, 1], [0, -40]);
  const heroFade = useTransform(heroScroll, [0, 0.85], [1, 0.08]);

  const { scrollYProgress: contactScroll } = useScroll({
    target: contactRef,
    offset: ['start end', 'center center'],
  });
  const contactScale = useTransform(contactScroll, [0, 1], [0.9, 1]);
  const contactOpacity = useTransform(contactScroll, [0, 0.7], [0.3, 1]);

  useEffect(() => {
    const saved = window.localStorage.getItem('yohannes-theme');
    if (saved === 'light' || saved === 'dark') {
      setTheme(saved);
      document.documentElement.dataset.theme = saved;
    } else {
      document.documentElement.dataset.theme = 'dark';
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try {
        window.localStorage.setItem('yohannes-theme', next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const updateClock = () => {
      try {
        setAddisTime(
          new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Africa/Addis_Ababa',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }).format(new Date())
        );
      } catch {
        setAddisTime('UTC+3');
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(id);
  }, []);

  // ⌘K / Ctrl-K anywhere, or "/" when not already typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing =
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === '/' && !typing && !paletteOpen) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paletteOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return FEATURED_PROJECTS;
    return FEATURED_PROJECTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const selectedProject = useMemo(() => {
    if (!selectedProjectId) return null;
    return FEATURED_PROJECTS.find((p) => p.id === selectedProjectId) ?? null;
  }, [selectedProjectId]);

  const selectedIndex = selectedProjectId
    ? FEATURED_PROJECTS.findIndex((p) => p.id === selectedProjectId)
    : -1;
  const nextProjectTitle =
    selectedIndex >= 0
      ? FEATURED_PROJECTS[(selectedIndex + 1) % FEATURED_PROJECTS.length].title
      : '';

  const handleStepProject = (delta: number) => {
    if (!selectedProjectId) return;
    const idx = FEATURED_PROJECTS.findIndex((p) => p.id === selectedProjectId);
    if (idx === -1) return;
    setSelectedProjectId(
      FEATURED_PROJECTS[(idx + delta + FEATURED_PROJECTS.length) % FEATURED_PROJECTS.length].id
    );
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <div
          id="top"
          className="theme-surface relative min-h-screen w-full bg-[var(--bg)] text-[var(--ink)]"
        >
          <a
            href="#about"
            className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-[70] focus-visible:rounded-full focus-visible:bg-[var(--accent)] focus-visible:px-5 focus-visible:py-2.5 focus-visible:text-sm focus-visible:font-semibold focus-visible:text-[var(--accent-ink)]"
          >
            Skip to content
          </a>

          <div className="surface-grain pointer-events-none fixed inset-0 z-0" aria-hidden="true" />

          {/* Ambient light wash synced to theme */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700"
            style={{
              background:
                theme === 'dark'
                  ? 'radial-gradient(ellipse 70% 45% at 50% 12%, rgba(45,212,191,0.09), transparent 72%)'
                  : 'radial-gradient(ellipse 70% 45% at 50% 12%, rgba(15,118,110,0.07), transparent 72%)',
            }}
          />

          {/* ─── HEADER ──────────────────────────────────────────────────────── */}
          <header
            className={`theme-surface fixed inset-x-0 top-0 z-40 w-full border-b ${
              scrolled || menuOpen
                ? 'border-[var(--rule)] bg-[var(--header-bg)] backdrop-blur-md'
                : 'border-transparent bg-transparent'
            }`}
            style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
          >
            <div className="flex h-16 w-full items-center justify-between px-6 md:px-12 lg:px-16 xl:px-20">
              <a
                href="#top"
                className="font-editorial text-lg font-medium tracking-[-0.02em] text-[var(--ink)] transition-opacity hover:opacity-80"
              >
                {PROFILE.name}
              </a>

              <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
                {NAV_ITEMS.map((item) => {
                  const current = activeSection === item.id;
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      aria-current={current ? 'true' : undefined}
                      className={`relative rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${
                        current
                          ? 'text-[var(--ink)]'
                          : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {current && (
                        <motion.span
                          layoutId="navActivePill"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-full bg-[var(--accent-soft)]"
                        />
                      )}
                      {item.label}
                    </a>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  aria-label="Open command palette (Command K)"
                  className="theme-surface ml-3 inline-flex items-center gap-2 rounded-full border border-[var(--rule)] bg-[var(--surface)] py-1.5 pl-3 pr-2 text-[12px] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)]"
                >
                  <Command className="h-3.5 w-3.5" />
                  <span className="font-mono-label text-[10px] tracking-[0.08em]">K</span>
                </button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={toggleTheme}
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                  className="theme-surface inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {theme === 'dark' ? (
                      <motion.span
                        key="sun"
                        initial={{ rotate: -65, opacity: 0, scale: 0.7 }}
                        animate={{ rotate: 0, opacity: 1, scale: 1 }}
                        exit={{ rotate: 65, opacity: 0, scale: 0.7 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Sun className="h-3.5 w-3.5" />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="moon"
                        initial={{ rotate: 65, opacity: 0, scale: 0.7 }}
                        animate={{ rotate: 0, opacity: 1, scale: 1 }}
                        exit={{ rotate: -65, opacity: 0, scale: 0.7 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Moon className="h-3.5 w-3.5" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>

                <motion.a
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="theme-surface inline-flex items-center gap-1.5 rounded-full border border-[var(--rule-strong)] bg-[var(--surface)] px-4 py-1.5 text-[12px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                >
                  <span>Resume</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </motion.a>
              </nav>

              <div className="flex items-center gap-2 md:hidden">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                  className="theme-surface inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)]"
                >
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-expanded={menuOpen}
                  aria-label="Toggle menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--ink)] hover:bg-[var(--surface-hover)]"
                >
                  {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <motion.div
              aria-hidden="true"
              style={{ scaleX: readingProgress }}
              className="h-px w-full origin-left bg-[var(--accent)]"
            />

            <AnimatePresence>
              {menuOpen && (
                <motion.nav
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  aria-label="Mobile"
                  className="theme-surface overflow-hidden border-t border-[var(--rule)] bg-[var(--bg)] px-6 md:hidden"
                >
                  <div className="flex flex-col py-3">
                    {NAV_ITEMS.map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        aria-current={activeSection === item.id ? 'true' : undefined}
                        className="flex items-baseline gap-3 border-b border-[var(--rule)] py-3 text-sm font-medium text-[var(--ink)]"
                      >
                        <span className="font-mono-label text-[10px] text-[var(--ink-muted)]">
                          {item.chapter}
                        </span>
                        <span
                          className={activeSection === item.id ? 'text-[var(--accent)]' : undefined}
                        >
                          {item.label}
                        </span>
                      </a>
                    ))}
                    <a
                      href={PROFILE.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="pt-3.5 pb-1 text-sm font-semibold text-[var(--accent)]"
                    >
                      Download Resume PDF ↗
                    </a>
                  </div>
                </motion.nav>
              )}
            </AnimatePresence>
          </header>

          <main className="relative z-10 w-full">
            {/* ─── HERO ──────────────────────────────────────────────────────── */}
            <section
              ref={heroRef}
              className="relative flex min-h-screen min-h-[100svh] w-full flex-col justify-between gap-6 px-6 pt-24 pb-12 md:px-12 lg:px-16 lg:pt-28 xl:px-20"
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: EASE }}
                className="flex flex-wrap items-center justify-between gap-3 font-mono-label text-xs text-[var(--ink-muted)]"
              >
                <span className="text-[var(--ink)]">{PROFILE.role}</span>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>
                    Addis Ababa, Ethiopia{addisTime ? ` · ${addisTime} EAT` : ''}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 text-[var(--ink-soft)]">
                    <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-70" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                    </span>
                    {PROFILE.remoteStatus}
                  </span>
                </span>
              </motion.div>

              {/* Expansive Interactive Particle Wordmark */}
              <motion.div
                style={{ y: heroWordY, scale: heroWordScale, opacity: heroFade }}
                className="relative my-2 h-[clamp(170px,30vh,380px)] w-full"
              >
                <SignalParticles theme={theme} text="YOHANNES" />
              </motion.div>

              {/* Formal First-Person Intro */}
              <motion.div
                style={{ y: heroCopyY, opacity: heroFade }}
                className="grid w-full items-end gap-8 border-t border-[var(--rule)] pt-8 lg:grid-cols-12 lg:gap-12"
              >
                <div className="lg:col-span-8">
                  <motion.h1
                    initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 0.72, delay: 0.08, ease: EASE }}
                    className="font-editorial text-[clamp(1.9rem,3.5vw,3.1rem)] font-medium leading-[1.12] tracking-[-0.025em] text-[var(--ink)]"
                  >
                    I am <span className="italic text-[var(--accent)]">Yohannes Getu</span>, a
                    senior full-stack developer with 5+ years of experience building software for
                    production.
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.16, ease: EASE }}
                    className="mt-4 max-w-[68ch] text-[15px] leading-[1.72] text-[var(--ink-soft)] sm:text-[16px]"
                  >
                    {PROFILE.bio}
                  </motion.p>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.62, delay: 0.24, ease: EASE }}
                  className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end"
                >
                  <MagneticButton
                    href="#about"
                    className="group inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-medium text-[var(--bg)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    <span>Explore</span>
                    <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                  </MagneticButton>
                  <MagneticButton
                    href={PROFILE.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="theme-surface inline-flex items-center gap-2 rounded-full border border-[var(--rule-strong)] bg-[var(--surface)] px-5 py-3 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <FileDown className="h-4 w-4" />
                    <span>Resume PDF</span>
                  </MagneticButton>
                  <button
                    type="button"
                    onClick={() => setPaletteOpen(true)}
                    className="hidden w-full items-center gap-2 pt-1 font-mono-label text-[11px] text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)] md:flex lg:justify-end"
                  >
                    <span>Press</span>
                    <kbd className="rounded border border-[var(--rule)] px-1.5 py-0.5 text-[10px] text-[var(--ink-soft)]">
                      ⌘K
                    </kbd>
                    <span>to jump anywhere</span>
                  </button>

                  <div className="flex w-full items-center gap-5 pt-2 text-sm text-[var(--ink-muted)] lg:justify-end">
                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-[var(--accent)]"
                    >
                      GitHub ↗
                    </a>
                    <a
                      href={PROFILE.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-[var(--accent)]"
                    >
                      LinkedIn ↗
                    </a>
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="transition-colors hover:text-[var(--accent)]"
                    >
                      Email ↗
                    </a>
                  </div>
                </motion.div>
              </motion.div>
            </section>

            {/* ─── PROOF BAND ────────────────────────────────────────────────── */}
            <ProofMetrics />

            {/* ─── 1. ABOUT (SCROLL-SCRUBBED WORD REVEAL) ────────────────────── */}
            <section
              id="about"
              className="theme-surface scroll-mt-16 w-full border-t border-[var(--rule)] bg-[var(--bg-alt)] py-28 lg:py-36"
            >
              <div className="grid w-full gap-16 px-6 md:px-12 lg:grid-cols-12 lg:gap-20 lg:px-16 xl:px-20">
                <div className="lg:col-span-7">
                  <p className="mb-8 flex items-center gap-3 font-mono-label text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                    <span className="text-[var(--accent)]">01</span>
                    <span className="h-px w-8 bg-[var(--rule-strong)]" aria-hidden="true" />
                    <span>About</span>
                  </p>
                  <h2 className="sr-only">About</h2>

                  <ScrollRevealText
                    text="I design backend systems, APIs, and full-stack products that stay reliable under real load. Clear architecture, clean code, and direct ownership from schema to deployment."
                    highlightWords={['reliable', 'real', 'ownership']}
                    className="font-editorial text-[clamp(1.85rem,3.6vw,3.35rem)] font-medium leading-[1.2] tracking-[-0.025em] text-[var(--ink)]"
                  />

                  <motion.p
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.65, ease: EASE }}
                    className="mt-10 max-w-[66ch] text-[15px] leading-[1.8] text-[var(--ink-soft)] sm:text-[16px]"
                  >
                    Based in Addis Ababa, Ethiopia, I collaborate remotely across time zones with
                    engineering and product teams. My experience spans national-level intelligence
                    infrastructure, multi-hospital clinical software, distributed analytics, and
                    applied machine learning pipelines.
                  </motion.p>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.7, ease: EASE }}
                  className="self-start lg:col-span-5"
                >
                  <SpotlightCard className="p-7 sm:p-8">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                      Education
                    </h3>
                    <p className="mt-3 font-editorial text-2xl font-medium text-[var(--ink)]">
                      {PROFILE.education.degree}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[var(--ink-soft)]">
                      {PROFILE.education.institution} · {PROFILE.education.location}
                    </p>
                    <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[var(--rule)] pt-5">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                          Period
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[var(--ink)]">
                          {PROFILE.education.period}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                          GPA
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[var(--accent)]">
                          {PROFILE.education.gpa}
                        </p>
                      </div>
                    </div>
                  </SpotlightCard>

                  <dl className="mt-6 divide-y divide-[var(--rule)] border-y border-[var(--rule)] text-sm">
                    <div className="flex items-center justify-between py-3.5">
                      <dt className="text-[var(--ink-muted)]">Location</dt>
                      <dd className="text-[var(--ink)]">{PROFILE.location}</dd>
                    </div>
                    <div className="flex items-center justify-between py-3.5">
                      <dt className="text-[var(--ink-muted)]">Email</dt>
                      <dd>
                        <a
                          href={`mailto:${PROFILE.email}`}
                          className="text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                        >
                          {PROFILE.email}
                        </a>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3.5">
                      <dt className="text-[var(--ink-muted)]">Phone</dt>
                      <dd>
                        <a
                          href={`tel:${PROFILE.phoneHref}`}
                          className="text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                        >
                          {PROFILE.phone}
                        </a>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3.5">
                      <dt className="text-[var(--ink-muted)]">Availability</dt>
                      <dd className="font-medium text-[var(--accent)]">{PROFILE.remoteStatus}</dd>
                    </div>
                  </dl>
                </motion.div>
              </div>
            </section>

            {/* ─── 2. PROCESS ────────────────────────────────────────────────── */}
            <ProcessSection />

            {/* ─── 3. EXPERIENCE (MASTER / DETAIL) ───────────────────────────── */}
            <ExperienceSection />

            {/* ─── 3. PROJECTS (PINNED HORIZONTAL GALLERY) ───────────────────── */}
            <section
              id="projects"
              className="theme-surface scroll-mt-16 w-full border-t border-[var(--rule)] bg-[var(--bg-alt)] pt-24 pb-20 lg:pt-28 lg:pb-24"
            >
              <div className="flex w-full flex-col justify-between gap-6 px-6 pb-8 md:px-12 lg:flex-row lg:items-end lg:px-16 xl:px-20">
                <motion.div
                  initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.65, ease: EASE }}
                >
                  <p className="mb-4 flex items-center gap-3 font-mono-label text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                    <span className="text-[var(--accent)]">04</span>
                    <span className="h-px w-8 bg-[var(--rule-strong)]" aria-hidden="true" />
                    <span>Projects</span>
                  </p>
                  <RevealHeading className="font-editorial text-[clamp(2.1rem,4vw,3.4rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
                    Selected Projects
                  </RevealHeading>
                  <p className="mt-3 max-w-[54ch] text-sm leading-[1.68] text-[var(--ink-soft)] sm:text-[15px]">
                    Production platforms, intelligence pipelines, and real-time analytics systems.
                  </p>
                </motion.div>

                <div
                  className="flex flex-wrap gap-1 sm:gap-2"
                  role="group"
                  aria-label="Filter projects by domain"
                >
                  {PROJECT_CATEGORIES.map((category) => {
                    const active = activeCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setActiveCategory(category)}
                        className={`relative px-3 py-2 text-[13px] font-medium transition-colors ${
                          active
                            ? 'text-[var(--ink)]'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {category}
                        {active && (
                          <motion.span
                            layoutId="workFilterUnderline"
                            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                            className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-[var(--accent)]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <p aria-live="polite" className="sr-only">
                Showing {filteredProjects.length} of {FEATURED_PROJECTS.length} projects
                {activeCategory === 'All' ? '' : ` in ${activeCategory}`}.
              </p>

              {/* Seamless Horizontal Gallery Track */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCategory}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28 }}
                >
                  <HorizontalGallery
                    projects={filteredProjects}
                    onSelect={setSelectedProjectId}
                  />
                </motion.div>
              </AnimatePresence>

              {/* Additional Work */}
              <div className="mt-10 w-full border-t border-[var(--rule)] px-6 pt-14 md:px-12 lg:px-16 xl:px-20">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Additional Work
                </h3>
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {ARCHIVE_PROJECTS.map((item, idx) => (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.48, delay: idx * 0.05, ease: EASE }}
                    >
                      <SpotlightCard className="h-full p-5">
                        <p className="text-[11px] font-medium text-[var(--accent)]">
                          {item.domain}
                        </p>
                        <h4 className="mt-1.5 font-editorial text-lg font-medium text-[var(--ink)]">
                          {item.title}
                        </h4>
                        <p className="mt-2 text-xs leading-[1.65] text-[var(--ink-soft)]">
                          {item.summary}
                        </p>
                        <p className="mt-4 font-mono-label text-[10px] text-[var(--ink-muted)]">
                          {item.stack.join(' · ')}
                        </p>
                      </SpotlightCard>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* ─── 4. SKILLS (INTERACTIVE SPOTLIGHT GRID) ────────────────────── */}
            <section
              id="skills"
              className="theme-surface scroll-mt-16 w-full border-t border-[var(--rule)] bg-[var(--bg)] py-28 lg:py-36"
            >
              <div className="w-full px-6 md:px-12 lg:px-16 xl:px-20">
                <motion.div
                  initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.62, ease: EASE }}
                  className="flex flex-col justify-between gap-4 border-b border-[var(--rule)] pb-10 sm:flex-row sm:items-end"
                >
                  <div>
                    <p className="mb-4 flex items-center gap-3 font-mono-label text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                      <span className="text-[var(--accent)]">05</span>
                      <span className="h-px w-8 bg-[var(--rule-strong)]" aria-hidden="true" />
                      <span>Skills</span>
                    </p>
                    <RevealHeading className="font-editorial text-[clamp(2.1rem,3.8vw,3.2rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
                      Technical Skills
                    </RevealHeading>
                  </div>
                  <p className="max-w-[40ch] text-sm leading-[1.6] text-[var(--ink-muted)]">
                    Languages, frameworks, databases, and ML/DevOps tooling used across production
                    systems.
                  </p>
                </motion.div>

                <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {SKILL_GROUPS.map((group, idx) => (
                    <motion.div
                      key={group.label}
                      initial={{ opacity: 0, y: 22 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.18 }}
                      transition={{ duration: 0.5, delay: idx * 0.045, ease: EASE }}
                    >
                      <SpotlightCard className="h-full p-6">
                        <h3 className="font-mono-label text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
                          {group.label}
                        </h3>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {group.items.map((item, itemIdx) => (
                            <motion.span
                              key={item}
                              initial={{ opacity: 0, y: 8, scale: 0.96 }}
                              whileInView={{ opacity: 1, y: 0, scale: 1 }}
                              viewport={{ once: true, amount: 0.4 }}
                              transition={{
                                duration: 0.34,
                                delay: Math.min(0.5, itemIdx * 0.022),
                                ease: EASE,
                              }}
                              whileHover={{ y: -2 }}
                              className="theme-surface cursor-default rounded-md border border-[var(--rule)] bg-[var(--bg-alt)] px-2.5 py-1 text-[13px] text-[var(--ink-soft)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                            >
                              {item}
                            </motion.span>
                          ))}
                        </div>
                      </SpotlightCard>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="mt-16 w-full">
                <p className="px-6 pb-4 font-mono-label text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)] md:px-12 lg:px-16 xl:px-20">
                  Core stack
                </p>
                <StackRibbon />
              </div>
            </section>

            {/* ─── 6. CONTACT / FOOTER ───────────────────────────────────────── */}
            <footer
              ref={contactRef}
              id="contact"
              className="theme-surface scroll-mt-16 w-full border-t border-[var(--rule)] bg-[var(--bg-alt)] pt-24 pb-12 lg:pt-28"
            >
              <div className="w-full px-6 md:px-12 lg:px-16 xl:px-20">
                <motion.div
                  style={{ scale: contactScale, opacity: contactOpacity }}
                  className="h-[clamp(150px,24vh,290px)] w-full"
                >
                  <SignalParticles theme={theme} text="LET'S TALK" />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.65, ease: EASE }}
                  className="mt-8 grid items-end gap-8 border-t border-[var(--rule)] pt-10 lg:grid-cols-12"
                >
                  <div className="lg:col-span-7">
                    <p className="mb-4 flex items-center gap-3 font-mono-label text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                      <span className="text-[var(--accent)]">06</span>
                      <span className="h-px w-8 bg-[var(--rule-strong)]" aria-hidden="true" />
                      <span>Contact</span>
                    </p>
                    <RevealHeading className="font-editorial text-[clamp(2rem,3.8vw,3.2rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[var(--ink)]">
                      Let&rsquo;s work together.
                    </RevealHeading>
                    <p className="mt-3 max-w-[54ch] text-[15px] leading-[1.7] text-[var(--ink-soft)] sm:text-[16px]">
                      Available for senior full-stack and backend roles, remote contracts, and
                      technical consulting. The fastest way to reach me is email.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
                    <MagneticButton
                      onClick={handleCopyEmail}
                      strength={12}
                      className="inline-flex items-center gap-2.5 rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-semibold text-[var(--bg)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                    >
                      {copiedEmail ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      <span>{copiedEmail ? 'Email copied' : PROFILE.email}</span>
                    </MagneticButton>
                    <span aria-live="polite" className="sr-only">
                      {copiedEmail ? 'Email address copied to clipboard' : ''}
                    </span>
                    <motion.a
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      href={`mailto:${PROFILE.email}`}
                      className="theme-surface inline-flex items-center gap-2 rounded-full border border-[var(--rule-strong)] bg-[var(--surface)] px-5 py-3 text-sm text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Email</span>
                    </motion.a>
                    <motion.a
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      href={`tel:${PROFILE.phoneHref}`}
                      className="theme-surface inline-flex items-center gap-2 rounded-full border border-[var(--rule-strong)] bg-[var(--surface)] px-5 py-3 text-sm text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <Phone className="h-4 w-4" />
                      <span>{PROFILE.phone}</span>
                    </motion.a>
                  </div>
                </motion.div>

                {/* Answers the practical questions a remote hire raises up front */}
                <dl className="mt-14 grid gap-px border-y border-[var(--rule)] bg-[var(--rule)] sm:grid-cols-2 lg:grid-cols-4">
                  {ENGAGEMENT.map((item, idx) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE }}
                      className="theme-surface bg-[var(--bg-alt)] px-5 py-6 transition-colors hover:bg-[var(--surface)]"
                    >
                      <dt className="font-mono-label text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                        {item.label}
                      </dt>
                      <dd className="mt-2 text-[15px] font-medium text-[var(--ink)]">
                        {item.value}
                      </dd>
                      <dd className="mt-1.5 text-[12px] leading-[1.55] text-[var(--ink-muted)]">
                        {item.note}
                      </dd>
                    </motion.div>
                  ))}
                </dl>

                <div className="mt-16 flex flex-col justify-between gap-6 border-t border-[var(--rule)] pt-8 font-mono-label text-[11px] text-[var(--ink-muted)] sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
                    <span>
                      © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}
                    </span>
                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-[var(--ink)]"
                    >
                      GitHub ↗
                    </a>
                    <a
                      href={PROFILE.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-[var(--ink)]"
                    >
                      LinkedIn ↗
                    </a>
                    <a
                      href={PROFILE.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-[var(--ink)]"
                    >
                      Resume PDF ↗
                    </a>
                  </div>

                  <a
                    href="#top"
                    className="inline-flex items-center gap-1.5 uppercase tracking-[0.12em] transition-colors hover:text-[var(--ink)]"
                  >
                    <span>Back to top</span>
                    <ArrowUp className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </footer>
          </main>

          <CaseStudyDrawer
            project={selectedProject}
            total={FEATURED_PROJECTS.length}
            position={selectedIndex + 1}
            nextTitle={nextProjectTitle}
            onClose={() => setSelectedProjectId(null)}
            onPrev={() => handleStepProject(-1)}
            onNext={() => handleStepProject(1)}
          />

          <CommandPalette
            open={paletteOpen}
            onClose={() => setPaletteOpen(false)}
            sections={NAV_ITEMS}
            onOpenProject={setSelectedProjectId}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        </div>
      </SmoothScroll>
    </MotionConfig>
  );
}
