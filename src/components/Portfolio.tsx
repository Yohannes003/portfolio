'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Bell,
  Building2,
  FileText,
  MessageCircle,
  MessageSquareText,
  Newspaper,
  Pill,
  Plus,
  Quote,
  Receipt,
  Smartphone,
  Stethoscope,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import {
  CORE_STACK,
  EXPERIENCE,
  FEATURED_PROJECTS,
  PROFILE,
  SKILL_GROUPS,
} from '@/data/portfolio';
import { SOCIAL_ICONS } from '@/data/social-icons';
import { TOOL_ICONS } from '@/data/tool-icons';
import { createAmbience, type Ambience } from '@/lib/ambience';
import { ACCENT, riderSpot, type SceneId } from '@/lib/formations';
import { Decode } from './Decode';
import { WorldCanvas } from './WorldCanvas';

const STOPS: { id: SceneId | 'experience'; label: string }[] = [
  { id: 'home', label: 'home' },
  { id: 'about', label: 'about' },
  { id: 'work', label: 'work' },
  ...FEATURED_PROJECTS.map((p) => ({ id: p.id as SceneId, label: p.title.toLowerCase() })),
  { id: 'experience', label: 'experience' },
  { id: 'tools', label: 'tools' },
  { id: 'contact', label: 'contact' },
];
const WORK_FROM = STOPS.findIndex((s) => s.id === 'work');
const WORK_TO = STOPS.findIndex((s) => s.id === 'experience') - 1;
const PORTRAIT = { width: 790, height: 810 };
const CORE = new Set<string>(CORE_STACK);
const SEEN = 'yohannes-entered';

type Phase = 'gate' | 'intro' | 'live';

const strong = 'font-semibold text-white transition-colors hover:text-[var(--accent)]';
const NAV = [
  { id: 'about', label: 'about' },
  { id: 'work', label: 'work' },
  { id: 'experience', label: 'experience' },
  { id: 'contact', label: 'contact' },
];
const inner = 'flex min-h-full flex-col px-6 py-28 md:px-10';
const column = 'w-full max-w-[460px] md:ml-[7vw]';

const ABOUT_ROWS: { label: string; value: string; note: string; to?: string }[] = [
  { label: 'build', value: 'Full-stack, end to end', note: 'Frontend, backend, mobile, systems and data', to: 'tools' },
  { label: 'analyse', value: 'Data, business and security', note: 'Finding the problem before building the fix' },
  { label: 'fields', value: 'Healthcare, intelligence, logistics', note: 'Where most of my work has been' },
  { label: 'studied', value: PROFILE.education.degree, note: PROFILE.education.institution },
  { label: 'based', value: PROFILE.location, note: `${PROFILE.timezone}, a full overlap with European hours` },
  { label: 'open to', value: 'Full-time or contract', note: 'Remote or on-site', to: 'contact' },
];

type JobScene = Extract<SceneId, `job-${string}`>;

/** Each job has its own shape. */
const JOB_SCENES: Record<string, JobScene> = {
  Revelo: 'job-revelo',
  Turing: 'job-turing',
  'INSA, Information Network Security Agency': 'job-insa',
  BLULABS: 'job-blulabs',
};

/** What circles each project: where its data comes from, or what it does. */
const PROJECT_ICONS: Partial<Record<string, [LucideIcon, string][]>> = {
  'hospital-platform': [[Stethoscope, 'Hospital operations'], [Pill, 'Pharmacy'], [Receipt, 'Billing'], [Smartphone, 'Mobile app']],
  marketpulse: [[Newspaper, 'News sites'], [MessageCircle, 'Social feeds'], [FileText, 'Public records']],
  pulseboard: [[Activity, 'Live events'], [Bell, 'Alerts'], [Building2, 'Organisations']],
  talentlens: [[MessageSquareText, 'Ask in plain English'], [Quote, 'Cited reports'], [UserCheck, 'Shortlist']],
};

/** Something that rides a scene's orbits. `world.ts` moves it every frame. */
function Rider({ rides, orbit, angle, title, color, children }: { rides: SceneId; orbit: number; angle: number; title: string; color: string; children: ReactNode }) {
  return (
    <span
      data-rides={rides}
      data-orbit={orbit}
      data-angle={angle.toFixed(4)}
      title={title}
      style={{ color }}
      className="pointer-events-auto absolute left-0 top-0 flex h-12 w-12 items-center justify-center rounded-full border border-current/30 bg-[var(--surface)] opacity-0"
    >
      {children}
    </span>
  );
}

function Logo({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
      <path d={path} />
    </svg>
  );
}

const orbitLayer = 'pointer-events-none fixed inset-0 overflow-hidden';

function SocialRiders({ rides }: { rides: SceneId }) {
  return SOCIAL_ICONS.map((icon, i) => (
    <Rider key={icon.name} rides={rides} title={icon.name} color={icon.color} {...riderSpot(i, SOCIAL_ICONS.length)}>
      <Logo path={icon.path} />
    </Rider>
  ));
}

/** One entry of a list where choosing an entry re-forms the particles. */
function Choice({ scene, title, note, open, onChoose, children }: { scene: SceneId; title: string; note: string; open: boolean; onChoose: () => void; children: ReactNode }) {
  return (
    <div>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={scene}
          onClick={onChoose}
          className="group flex w-full items-start justify-between gap-4 py-4 text-left"
        >
          <span>
            <span
              style={open ? { color: ACCENT[scene] } : undefined}
              className="block font-semibold text-white transition-colors group-hover:text-[var(--accent)]"
            >
              {title}
            </span>
            <span className="mt-0.5 block text-[15px] text-[var(--ink-soft)]">{note}</span>
          </span>
          <Plus aria-hidden="true" className={`mt-1 h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-opacity ${open ? 'opacity-0' : ''}`} />
        </button>
      </h3>
      <div id={scene} hidden={!open} className="pb-5 text-[15px] leading-[1.6] text-[var(--ink-soft)]">
        {children}
      </div>
    </div>
  );
}

/** Whether a stop still has content to scroll in this direction. */
function canScroll(el: HTMLElement | null, delta: number) {
  if (!el) return false;
  return delta > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 2;
}

export function Portfolio() {
  const [phase, setPhase] = useState<Phase>('gate');
  const [introScene, setIntroScene] = useState<SceneId>('name');
  const [closeUp, setCloseUp] = useState(false);
  const [active, setActive] = useState(0);
  const [sound, setSound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [job, setJob] = useState<JobScene>('job-insa');
  const timers = useRef<number[]>([]);
  const audio = useRef<Ambience | null>(null);

  const finish = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    setCloseUp(false);
    try {
      sessionStorage.setItem(SEEN, '1');
    } catch {
      // Private mode: the intro simply plays again next time.
    }
    setPhase('live');
  }, []);

  // Returning visitors, deep links and reduced motion go straight in.
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN) !== null;
    } catch {
      // Storage unavailable.
    }
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!seen && !calm && !window.location.hash) return;
    const id = window.setTimeout(finish, 0);
    return () => window.clearTimeout(id);
  }, [finish]);

  const activeRef = useRef(0);
  const show = useCallback((index: number) => {
    const next = Math.min(STOPS.length - 1, Math.max(0, index));
    if (next === activeRef.current) return;
    activeRef.current = next;
    setActive(next);
    window.history.replaceState(null, '', `#${STOPS[next].id}`);
    const el = document.getElementById(STOPS[next].id);
    if (el) el.scrollTop = 0;
    // The old stop becomes inert, so keyboard focus has to move with us.
    window.requestAnimationFrame(() => el?.focus({ preventScroll: true }));
  }, []);

  // Links, the address bar and the back button all arrive as a hash.
  useEffect(() => {
    const read = () => {
      const index = STOPS.findIndex((s) => `#${s.id}` === window.location.hash);
      if (index >= 0) show(index);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [show]);

  // One gesture, one stop. Long stops scroll normally until they reach an edge.
  useEffect(() => {
    if (phase !== 'live') return;
    let lastWheel = 0;
    let lastMove = 0;
    let touchY = 0;
    let touchEdges = { up: false, down: false };
    const current = () => document.getElementById(STOPS[activeRef.current].id);
    const move = (delta: number) => {
      lastMove = performance.now();
      show(activeRef.current + delta);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < 4) return;
      const now = performance.now();
      const quiet = now - lastWheel > 110;
      lastWheel = now;
      if (canScroll(current(), e.deltaY)) {
        lastMove = now - 100;
        return;
      }
      const since = now - lastMove;
      if (since > 400 && (quiet || since > 1100)) move(Math.sign(e.deltaY));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') return show(0);
      if (e.key === 'ArrowRight') return move(1);
      if (e.key === 'ArrowLeft') return move(-1);
      const delta = ['ArrowDown', 'PageDown'].includes(e.key) ? 1 : ['ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0;
      if (!delta) return;
      e.preventDefault();
      const el = current();
      if (canScroll(el, delta)) el?.scrollBy({ top: delta * (e.key.startsWith('Page') ? 500 : 120), behavior: 'smooth' });
      else if (!e.repeat) move(delta);
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
      touchEdges = { up: !canScroll(current(), -1), down: !canScroll(current(), 1) };
    };
    const onTouchEnd = (e: TouchEvent) => {
      const dy = touchY - e.changedTouches[0].clientY;
      if (Math.abs(dy) < 50) return;
      if (dy > 0 ? touchEdges.down : touchEdges.up) move(Math.sign(dy));
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [phase, show]);

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      audio.current?.close();
    },
    []
  );

  const setAmbience = (on: boolean) => {
    audio.current ??= createAmbience();
    audio.current.set(on);
    setSound(on);
  };

  /** The opening: three lines, then a face in close-up, then the camera pulls back to Home. */
  const play = (from: SceneId) => {
    timers.current.forEach((t) => window.clearTimeout(t));
    setPhase('intro');
    setIntroScene(from);
    const start = from === 'name' ? 2600 : 0;
    const cues: [number, () => void][] = [
      [start, () => setIntroScene('hello')],
      [start + 3200, () => setIntroScene('unseen')],
      [start + 6500, () => setIntroScene('reveal')],
      [start + 9300, () => { setCloseUp(true); setIntroScene('home'); }],
      [start + 12700, () => { setCloseUp(false); audio.current?.hit(); }],
      [start + 14300, finish],
    ];
    timers.current = cues.map(([at, cue]) => window.setTimeout(cue, at));
  };

  const enter = (withSound: boolean) => {
    if (withSound) setAmbience(true);
    play('hello');
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const live = phase === 'live';
  const here = STOPS[active].id;
  const worldScene = here === 'experience' ? job : here;
  /** Shared wiring for a full-screen stop. */
  const stop = (id: string) => {
    const on = live && STOPS[active].id === id;
    return { id, tabIndex: -1, inert: !on, 'data-stop': on ? 'on' : 'off' } as const;
  };
  const isOn = (id: string) => live && STOPS[active].id === id;
  const chrome = `transition-opacity duration-1000 ${live ? 'opacity-100' : 'pointer-events-none opacity-0'}`;

  return (
    <div data-stage className="fixed inset-0 overflow-hidden">
      <div className="fixed inset-0">
        <WorldCanvas scene={live ? worldScene : introScene} closeUp={closeUp} portrait={PROFILE.portrait} />
      </div>

      {/* Letterbox, only while the film runs */}
      {['top-0', 'bottom-0'].map((edge) => (
        <div
          key={edge}
          aria-hidden="true"
          data-gate
          className={`pointer-events-none fixed inset-x-0 z-20 h-[12vh] bg-black transition-transform duration-[1400ms] ease-in-out ${edge} ${phase === 'intro' && introScene === 'home' ? '' : edge === 'top-0' ? '-translate-y-full' : 'translate-y-full'}`}
        />
      ))}

      {phase !== 'live' && (
        <div className="fixed inset-0 z-30" data-gate>
          {phase === 'gate' ? (
            <div className="absolute inset-x-0 top-[56%] flex flex-col items-center gap-7 px-6 text-center">
              <p className="font-mono text-xs text-[var(--ink-muted)]">
                senior full-stack developer, addis ababa
              </p>
              <div className="flex items-center gap-5 text-base">
                <button type="button" onClick={() => enter(true)} className="py-2 font-semibold text-white hover:text-[var(--accent)]">
                  Enter with sound
                </button>
                <span aria-hidden="true" className="h-4 w-px bg-[var(--rule-strong)]" />
                <button type="button" onClick={() => enter(false)} className="py-2 text-[var(--ink-soft)] hover:text-white">
                  Enter quietly
                </button>
              </div>
            </div>
          ) : null}
          <button
            type="button"
            onClick={finish}
            className="absolute bottom-6 right-6 p-2 font-mono text-xs text-[var(--ink-soft)] hover:text-white md:right-8"
          >
            skip intro
          </button>
        </div>
      )}

      {/* Fixed controls around the edge */}
      <header
        inert={!live}
        className={`fixed inset-x-0 top-0 z-20 flex items-start justify-between bg-gradient-to-b from-[var(--bg)] from-60% to-transparent px-6 pb-8 pt-6 font-mono text-xs leading-[1.9] md:px-8 ${chrome}`}
      >
        <div>
          <a href="#home" className="text-white">
            yohannes getu
          </a>
          <p className="hidden text-[var(--ink-muted)] sm:block">
            <Decode text="senior full-stack developer" on={live} />
          </p>
        </div>
        <nav aria-label="Primary" className="flex gap-4 text-[var(--ink-soft)] sm:gap-6">
          {NAV.map((item) => {
            const on =
              item.label === 'work'
                ? active >= WORK_FROM && active <= WORK_TO
                : STOPS[active].id === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={on ? 'true' : undefined}
                className={on ? 'text-white' : 'hover:text-white'}
              >
                {item.label}
                <span aria-hidden="true" className="ml-1.5 hidden sm:inline">{on ? '◆' : '◇'}</span>
              </a>
            );
          })}
          <a href={PROFILE.resumeUrl} target="_blank" rel="noopener noreferrer" className="hidden hover:text-white sm:inline">resume</a>
        </nav>
      </header>

      <div
        inert={!live}
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between bg-gradient-to-t from-[var(--bg)] to-transparent px-6 pb-5 pt-10 font-mono text-xs md:px-8 ${chrome}`}
      >
        <button
          type="button"
          aria-pressed={sound}
          onClick={() => setAmbience(!sound)}
          className="pointer-events-auto py-2 text-[var(--ink-soft)] hover:text-white"
        >
          sound {sound ? 'on' : 'off'}
        </button>
        <div className="pointer-events-auto flex flex-col items-end gap-4">
          <div className="flex items-center gap-3">
          <span className="hidden text-[var(--ink-muted)] sm:inline">
            <Decode text={STOPS[active].label} on={live} />
          </span>
          {([[-1, 'Previous stop', ArrowUp], [1, 'Next stop', ArrowDown]] as const).map(([delta, label, Icon]) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              disabled={delta < 0 ? active === 0 : active === STOPS.length - 1}
              onClick={() => show(active + delta)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--rule)] bg-[var(--surface)] text-white transition-colors hover:border-[var(--rule-strong)] disabled:opacity-35"
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
          </div>
        </div>
      </div>

      <main inert={!live} className={`absolute inset-0 z-10 ${chrome}`}>
        <section {...stop('home')} aria-label="Introduction">
          {PROFILE.portrait && (
            <Image
              src={PROFILE.portrait}
              alt=""
              width={PORTRAIT.width}
              height={PORTRAIT.height}
              sizes="480px"
              className="flat-portrait"
            />
          )}
          <div className={`${inner} relative items-center justify-end text-center`}>
            <h1 className="film-title pl-[0.34em] text-[clamp(1.2rem,3.9vw,3.1rem)] font-semibold uppercase leading-[1.2] tracking-[0.34em] text-white">
              Yohannes Getu
            </h1>
            <div className="film-credits">
              <p className="mx-auto mt-4 max-w-[46ch] text-[17px] leading-[1.6] text-[var(--ink-soft)]">
                Senior full-stack developer in Addis Ababa. I build the systems behind the screen, and
                the apps people use on top of them.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-x-7 gap-y-2">
                <a href="#work" className={strong}>See my work</a>
                <a href="#about" className={strong}>About me</a>
                <a href="#contact" className={strong}>Get in touch</a>
                <button type="button" onClick={() => play('name')} className="text-[var(--ink-soft)] transition-colors hover:text-white">
                  Replay intro
                </button>
              </div>
            </div>
          </div>
        </section>

        <section {...stop('about')} aria-label="About">
          <div className={`${inner} items-center justify-center`}>
            <div data-particle-text className="grid w-full max-w-[1220px] items-center gap-x-10 gap-y-10 lg:grid-cols-[230px_1fr_1fr] xl:grid-cols-[340px_1fr_1fr] xl:gap-x-14">
              {PROFILE.portrait && (
                <div data-particle-photo className="portrait w-[190px] lg:w-[230px] xl:w-[340px]">
                  <Image
                    src={PROFILE.portrait}
                    alt="Yohannes Getu in a light suit, tie and glasses"
                    width={PORTRAIT.width}
                    height={PORTRAIT.height}
                    sizes="(min-width: 1280px) 340px, 230px"
                    loading="eager"
                    className="h-auto w-full"
                  />
                </div>
              )}
              <div>
                <h2 className="text-2xl font-semibold tracking-[-0.02em] text-white">About me</h2>
                <div className="mt-5 space-y-4 text-base leading-[1.65] text-[var(--ink-soft)]">
                  <p>
                    I’m a software developer from Addis Ababa. I work across the stack, from the database
                    to the app on your phone, and I like the part most people never see.
                  </p>
                  <p>
                    I usually start with the data. Once its structure is right, everything on top gets
                    simpler. It’s also why I enjoy analysis: I want to know what the numbers say, what
                    the business needs and where the security gaps are before I write much code.
                  </p>
                  <p>
                    So far that has meant hospitals, national intelligence and logistics, with a computer
                    science degree along the way.
                  </p>
                </div>
              </div>
              <dl className="border-t border-[var(--rule)]">
                {ABOUT_ROWS.map((row) => (
                  <div key={row.label} className="grid grid-cols-[84px_1fr] gap-4 border-b border-[var(--rule)] py-3.5">
                    <dt className="font-mono text-xs leading-[2] text-[var(--ink-muted)]">{row.label}</dt>
                    <dd>
                      {row.to ? (
                        <a href={`#${row.to}`} className={strong}>{row.value}</a>
                      ) : (
                        <span className="font-semibold text-white">{row.value}</span>
                      )}
                      <span className="mt-0.5 block text-[15px] text-[var(--ink-soft)]">{row.note}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section {...stop('work')} aria-label="Work">
          <div className={`${inner} items-center justify-center text-center`}>
            <h2 className="sr-only">My work</h2>
            <div className="mt-[24vh]">
              <p className="mx-auto max-w-[40ch] text-[17px] leading-[1.65] text-[var(--ink-soft)]">
                Healthcare platforms, data pipelines and AI tools. Scroll through them, or jump to one.
              </p>
              <ul className="mx-auto mt-6 flex max-w-[640px] flex-wrap justify-center gap-x-7 gap-y-2.5">
                {FEATURED_PROJECTS.map((project) => (
                  <li key={project.id}>
                    <a href={`#${project.id}`} className={strong}>{project.title}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {FEATURED_PROJECTS.map((project) => (
          <section key={project.id} {...stop(project.id)} aria-label={project.title}>
            <div aria-hidden="true" className={orbitLayer}>
              {project.id === 'sociallens' && <SocialRiders rides="sociallens" />}
              {PROJECT_ICONS[project.id]?.map(([Icon, title], i, all) => (
                <Rider key={title} rides={project.id as SceneId} title={title} color={ACCENT[project.id as SceneId]} {...riderSpot(i, all.length)}>
                  <Icon className="h-6 w-6" strokeWidth={1.8} />
                </Rider>
              ))}
            </div>
            <div className={`${inner} pointer-events-none relative justify-end md:justify-center tall:justify-end!`}>
            <div className={`${column} pointer-events-auto`}>
              <p className="font-mono text-xs text-[var(--ink-muted)]">
                <Decode
                  on={isOn(project.id)}
                  text={`${project.context === 'Selected Project' ? project.category.toLowerCase() : project.context.toLowerCase()}, ${project.year}`}
                />
              </p>
              <h2 className="mt-3 text-[clamp(1.6rem,2.6vw,2.2rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-white">
                {project.title}
              </h2>
              <p className="mt-4 text-[17px] leading-[1.65] text-[var(--ink-soft)]">{project.summary}</p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-base">
                <Link href={`/projects/${project.id}`} aria-label={`${project.title} case study`} className={strong}>
                  Read the case study
                </Link>
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--ink-soft)] hover:text-white">
                    {project.liveUrl.replace('https://', '')} ↗
                  </a>
                )}
              </div>
            </div>
            </div>
          </section>
        ))}

        <section {...stop('experience')} aria-label="Experience">
          <div className={`${inner} relative justify-end tall:pt-[52svh]! md:pointer-events-none md:justify-center tall:justify-end!`}>
          <div className={`${column} pointer-events-auto md:max-w-[420px] xl:max-w-[500px]`}>
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-white">Where I’ve worked</h2>
            <div className="mt-6 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
              {EXPERIENCE.map((role) => {
                const scene = JOB_SCENES[role.company];
                return (
                  <Choice
                    key={role.company}
                    scene={scene}
                    title={role.company}
                    note={`${role.role}, ${role.period}`}
                    open={job === scene}
                    onChoose={() => setJob(scene)}
                  >
                    <ul className="space-y-2.5">
                      {role.highlights.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </Choice>
                );
              })}
            </div>
            <p className="mt-5 text-[15px] leading-[1.6] text-[var(--ink-muted)]">
              {PROFILE.education.degree}, {PROFILE.education.institution}, {PROFILE.education.period}
            </p>
          </div>
          </div>
        </section>

        <section {...stop('tools')} aria-label="Tools">
          <div aria-hidden="true" className={orbitLayer}>
            {TOOL_ICONS.map((icon, i) => (
              <Rider
                key={icon.name}
                rides="tools"
                title={icon.name}
                color={icon.color}
                orbit={(i % 3) + 1}
                angle={(Math.floor(i / 3) / Math.ceil(TOOL_ICONS.length / 3)) * Math.PI * 2 + (i % 3) * 0.3}
              >
                <Logo path={icon.path} />
              </Rider>
            ))}
          </div>
          <div className={`${inner} relative justify-end tall:pt-[52svh]! md:pointer-events-none md:justify-center tall:justify-end!`}>
          <div className={`${column} pointer-events-auto md:max-w-[440px] xl:max-w-[500px]`}>
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-white">What I reach for</h2>
            <dl className="mt-6 space-y-3.5">
              {SKILL_GROUPS.map((group) => (
                <div key={group.label} className="grid gap-x-6 sm:grid-cols-[130px_1fr]">
                  <dt className="font-mono text-xs leading-[2.1] text-[var(--ink-muted)]">{group.label.toLowerCase()}</dt>
                  <dd className="text-[15px] leading-[1.65] text-[var(--ink-muted)]">
                    {group.items.map((item, i) => (
                      <span key={item} className={CORE.has(item) ? 'font-semibold text-white' : undefined}>
                        {item}
                        {i < group.items.length - 1 ? ', ' : ''}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          </div>
        </section>

        <section {...stop('contact')} aria-label="Contact">
          <div className={`${inner} items-center justify-center text-center`}>
          <h2 className="sr-only">Contact</h2>
          <div className="mt-[24vh]">
            <p className="mx-auto max-w-[40ch] text-[17px] leading-[1.65] text-[var(--ink-soft)]">
              I’m open to full-time roles and contracts, remote or on-site, in development or analysis.
            </p>
            <a href={`mailto:${PROFILE.email}`} className="mt-5 inline-block text-[clamp(1.2rem,2.2vw,1.7rem)] font-semibold text-white hover:text-[var(--accent)]">
              {PROFILE.email}
            </a>
            <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px] text-[var(--ink-soft)]">
              <button type="button" onClick={copyEmail} className="hover:text-white">{copied ? 'Copied' : 'Copy email'}</button>
              <a href={`tel:${PROFILE.phoneHref}`} className="hover:text-white">{PROFILE.phone}</a>
              <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">GitHub</a>
              <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">LinkedIn</a>
              <a href={PROFILE.resumeUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">Resume</a>
            </div>
            <span aria-live="polite" className="sr-only">{copied ? 'Email copied' : ''}</span>
          </div>
          </div>
        </section>
      </main>
      <noscript>
        <style>{'.flat-portrait{display:block!important}[data-gate]{display:none!important}[data-stage],main{position:static!important}main,header{opacity:1!important;pointer-events:auto!important}[data-stop]{position:static!important;opacity:1!important;visibility:visible!important}'}</style>
      </noscript>
    </div>
  );
}
