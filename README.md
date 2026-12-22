<div align="center">

# Yohannes Getu — Portfolio

**Senior Full-Stack Developer · Addis Ababa, Ethiopia**

An editorial, motion-led personal site built as a production application rather than a template —
particle typography on canvas, a ⌘K command palette, scroll-pinned project galleries, and a
case-study drawer, all theme-aware and accessible.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Motion](https://img.shields.io/badge/Motion-15-FF4D6D?style=flat-square)](https://motion.dev)

[**Live site**](https://yohannes-getu.vercel.app) · [LinkedIn](https://www.linkedin.com/in/yohannes-getu-130720238) · [Email](mailto:yohannes.g3tu@gmail.com)

<img src="docs/preview-hero.jpg" alt="Hero section: the name YOHANNES rendered as thousands of canvas particles above an editorial introduction" width="100%">

</div>

---

## Contents

- [What's interesting here](#whats-interesting-here)
- [Features](#features)
- [Screens](#screens)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Running locally](#running-locally)
- [Editing the content](#editing-the-content)
- [Accessibility & performance](#accessibility--performance)
- [License](#license)

---

## What's interesting here

Most of the engineering in this repo went into problems that only show up once you build the
thing. Four worth calling out:

### Particle wordmark that actually uses the right font

`SignalParticles` rasterises the wordmark to an offscreen canvas, samples the glyph pixels, and
springs ~4,200 particles toward those targets with `dt`-normalised physics (so it behaves the same
on 60Hz and 120Hz displays).

The subtle part: `next/font` self-hosts fonts under a *generated* family name, so asking the canvas
for `"Plus Jakarta Sans"` silently falls back to system-ui — the wordmark renders in the wrong
typeface and nothing errors. The family is read off the CSS variable at runtime instead, and the
sampler re-runs once `document.fonts` reports the real face is ready.

### Hover-to-reveal that doesn't fight the cursor

The experience section reveals a role's detail on hover. The obvious implementation — an accordion
that expands in place — is unstable: opening a row collapses a taller one above it, the list
shrinks, the pointer is orphaned outside it, the panel reverts, the row pushes back down, and it
oscillates.

So it's built as **master–detail**: a constant-height list with the detail in a fixed panel beside
it. Rows never resize, so nothing moves under the cursor. Hover previews, click pins, keyboard
focus behaves like hover, and touch devices get a plain accordion since hover doesn't exist there.

### Reduced motion done properly

`prefers-reduced-motion` is handled in CSS rather than by branching React trees on
`useReducedMotion()`. Two reasons, both learned the hard way:

1. The hook resolves differently on the server than on the client, so branching on it **desyncs
   hydration**.
2. `MotionConfig reducedMotion="user"` suppresses transform *animations* but still applies the
   `initial` transform — which strands a masked heading at `translateY(112%)`, permanently hidden
   behind its own mask.

Heading reveals are therefore CSS transitions toggled by an `IntersectionObserver`, with a
`@media (prefers-reduced-motion: reduce)` block that simply puts the type in place. Browser-evaluated,
zero hydration surface.

### Everything reachable from the keyboard

`⌘K` (or `/`) opens a command palette that indexes every section, every case study — searchable by
title, category *and* tech stack, so typing `rag` finds TalentLens — plus copy-email, résumé
download and the theme switch. Programmatic navigation routes through the Lenis instance rather
than `scrollIntoView`, which smooth-scroll libraries override on the next frame.

---

## Features

| | |
|---|---|
| **Interactive wordmark** | Canvas particles resolve out of noise; cursor repulsion, click shockwave, parallax rotation |
| **Command palette** | `⌘K` / `/` — fuzzy search across sections, case studies and actions |
| **Scroll-pinned gallery** | Vertical scroll pans the project track sideways on desktop; native snap-scroll on touch |
| **Case-study drawer** | Per-project overview, architecture diagram, stack, position counter, focus trap |
| **Master–detail experience** | Hover a role to reveal it without any layout shift |
| **Proof metrics** | Headline numbers count up on first view, server-rendered at full value for crawlers |
| **Process section** | Scroll-tracked spine through the four steps of how the work runs |
| **Dual theme** | Dark and light, persisted to `localStorage`, no flash before hydration |
| **Scroll-spy nav** | Active-section pill plus a reading-progress hairline |
| **Print stylesheet** | `⌘P` produces a clean light dossier with expanded link URLs |

---

## Screens

<table>
<tr>
<td width="50%"><img src="docs/preview-experience.jpg" alt="Experience section showing a list of roles beside a pinned detail panel"><br><sub><b>Master–detail experience</b> — hover a role, panel swaps, rows never move</sub></td>
<td width="50%"><img src="docs/preview-process.jpg" alt="Process section with a scroll-tracked vertical spine through four numbered steps"><br><sub><b>Process</b> — scroll-tracked spine</sub></td>
</tr>
<tr>
<td colspan="2"><img src="docs/preview-palette.jpg" alt="Command palette open over the hero, listing navigation targets and case studies"><br><sub><b>Command palette</b> — <code>⌘K</code> from anywhere</sub></td>
</tr>
</table>

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack, static export) |
| UI | React 19, TypeScript 5.8 |
| Styling | Tailwind CSS v4, CSS custom properties for theming |
| Motion | Motion (Framer Motion) 15, Lenis smooth scroll |
| Type | Fraunces (editorial), Plus Jakarta Sans (UI), IBM Plex Mono (labels) |
| Graphics | Canvas 2D particle system, hand-authored inline SVG diagrams |
| Icons | Lucide |

---

## Project structure

```
src/
├── app/
│   ├── layout.tsx            Fonts, metadata, JSON-LD, theme anti-flash script
│   ├── page.tsx              Entry point
│   ├── globals.css           Theme tokens, reveal masks, marquee, print styles
│   ├── opengraph-image.tsx   Generated OG card
│   ├── sitemap.ts            robots.ts, not-found.tsx alongside
│   └── icon.svg
├── components/
│   ├── PortfolioClient.tsx   Shell: header, hero, about, projects, skills, contact
│   ├── ExperienceSection.tsx Master–detail roles
│   ├── ProcessSection.tsx    Scroll-tracked spine
│   ├── CommandPalette.tsx    ⌘K surface
│   ├── SignalParticles.tsx   Canvas wordmark engine
│   ├── HorizontalGallery.tsx Scroll-pinned project track
│   ├── CaseStudyDrawer.tsx   Focus-trapped detail drawer
│   ├── ArchitectureDiagram.tsx
│   ├── ProofMetrics.tsx      Count-up credibility band
│   ├── StackRibbon.tsx       Seamless marquee
│   ├── MagneticButton.tsx    Pointer-magnetic CTAs
│   ├── RevealHeading.tsx     CSS mask reveal
│   ├── ScrollRevealText.tsx  Word-by-word scrub
│   ├── SpotlightCard.tsx     Cursor spotlight surface
│   └── SmoothScroll.tsx      Lenis provider + scrollToSection()
├── data/
│   └── portfolio.ts          All content: profile, projects, experience, skills, process
└── hooks/
    └── useActiveSection.ts   Scroll-spy
```

---

## Running locally

Requires **Node 20+** and **pnpm**.

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

Other scripts:

```bash
pnpm build        # production build
pnpm start        # serve the production build
pnpm typecheck    # tsc --noEmit
```

---

## Editing the content

Everything renders from a single typed source — **`src/data/portfolio.ts`**. No copy is hardcoded
in components, so adding a project or role means adding an object, not touching JSX.

```ts
// Add a project
FEATURED_PROJECTS.push({
  id: 'my-project',
  number: '06',
  title: 'My Project',
  category: 'Analytics',
  metric: '99.9%',
  metricLabel: 'Uptime',
  liveUrl: 'https://…',      // renders a "View live" button
  repoUrl: 'https://…',      // renders a "Source" button
  // …
});
```

Project artwork lives in `public/projects/` and is referenced by the `image` field. Images are
served through `next/image`, so AVIF/WebP conversion and responsive sizing are automatic — commit
the full-resolution original.

---

## Accessibility & performance

- Statically prerendered; every route ships as static HTML
- `next/image` with AVIF/WebP and per-breakpoint `sizes`; off-screen gallery plates never download
- Skip-to-content link, focus-visible rings throughout, focus trap and focus restore in the drawer
- `aria-live` announcements for filter results and clipboard actions
- Full keyboard operation — palette, drawer (`Esc` / `←` / `→`), filters, accordion
- Headline numbers server-render at true value, so they exist without JavaScript
- Reduced motion honoured across particles, scroll, marquee, reveals and the magnetic cursor
- Verified against a real browser over the Chrome DevTools Protocol: zero console errors or
  hydration mismatches in both motion modes

---

## License

© Yohannes Getu. The source is public for reference; the written content, résumé and project
imagery are not licensed for reuse.
