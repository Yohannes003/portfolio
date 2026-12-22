<div align="center">

# Yohannes Getu — Portfolio

**Senior Full-Stack Developer · Addis Ababa, Ethiopia**

A portfolio that opens like a film. 42,000 Three.js particles tell a short story, build my face
out of code, then reshape themselves into a picture of each project and job.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Three.js](https://img.shields.io/badge/Three.js-0.188-000000?style=flat-square&logo=three.js&logoColor=white)](https://threejs.org)

[**Live site**](https://yohannes-getu.vercel.app) · [LinkedIn](https://www.linkedin.com/in/yohannes-getu-130720238) · [Email](mailto:yohannes.g3tu@gmail.com)

<img src="docs/preview-hero.jpg" alt="Home: a portrait drawn in small code characters that blow away from one shoulder, above the name Yohannes Getu" width="100%">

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

### One particle buffer, many shapes

Every scene is the same set of particles. `src/lib/formations.ts` describes each shape as a function
that returns a point, and `src/lib/world.ts` morphs between two of them in the vertex shader, so a
transition costs the CPU nothing per frame. Changing direction mid-flight first bakes the current
in-between positions, which means nothing ever snaps. A change tears the old shape away from the left
along a smooth flow field, holds it as an out-of-focus cloud, then pulls it onto the next shape.
Bloom, colour fringing and torn scanlines are added as post-processing.

### A face written in code

`src/lib/portrait.ts` reads a cut-out photo, splits it into a grid and gives every cell a depth, so
the portrait turns in 3D. The shader draws each cell as a character from a small texture: dots in the
shadows, denser characters such as `#` and `&` in the light. Thin dark features are deepened so the
glasses and eyes survive at that size, while highlights are left alone to keep the skin tone true.
The pointer lights the portrait but cannot push it out of shape.

### Particles that become the page's text

In About, the particles land exactly on the laid-out HTML text and fade into it,
so what is left is ordinary, selectable, accessible text. The portrait forms the same way, with brighter
pixels attracting more particles.

### Text in the page's real font

Words are sampled from an offscreen canvas. `next/font` self-hosts fonts under a generated family
name, so the name is read from the CSS variable and sampling waits for `document.fonts`.

### Sound without audio files

`src/lib/ambience.ts` generates the ambient drone with the Web Audio API. It never starts unless a
visitor asks for it.

---

## Features

| | |
|---|---|
| **Intro** | Three lines of text, a close-up made of code, then the camera pulls back. Plays once per tab, can be skipped or replayed |
| **Navigation** | One full-screen stop at a time: wheel, swipe, arrow keys, `Esc` for home, or a direct link |
| **Projects** | Each one is an atom whose centre shows what the project does. Where a project collects data, particles stream in from its sources |
| **Experience** | Choosing a job re-forms the atom: a shield, a medical cross with a heartbeat, a neural network or code braces |
| **Tools** | The logos of the tools I use orbit as electrons |
| **Project pages** | Every case study has a statically generated `/projects/[id]` page |
| **Print stylesheet** | Prints as plain dark text on white |

---

## Screens

<table>
<tr>
<td width="50%"><img src="docs/preview-intro.jpg" alt="Extreme close-up of a face made of code characters, between black film bars"><br><sub><b>Intro</b></sub></td>
<td width="50%"><img src="docs/preview-about.jpg" alt="Portrait, short biography and a list of facts"><br><sub><b>About</b></sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/preview-projects.jpg" alt="West Pharma project beside a capsule made of particles"><br><sub><b>Projects</b></sub></td>
<td width="50%"><img src="docs/preview-experience.jpg" alt="List of roles beside a shield made of particles"><br><sub><b>Experience</b></sub></td>
</tr>
</table>

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, TypeScript 5.8 |
| Styling | Tailwind CSS v4 |
| 3D | Three.js with custom GLSL shaders |
| Scroll | Lenis on the case-study pages |
| Type | Figtree, Geist Mono |
| Icons | Lucide |

---

## Project structure

```
src/
├── app/                      Layout, home page, case-study pages, OG card, sitemap
├── components/
│   ├── Portfolio.tsx         Intro, sections and fixed controls
│   ├── Decode.tsx            Labels that resolve out of noise
│   ├── WorldCanvas.tsx       Loads and hosts the Three.js world
│   ├── ArchitectureDiagram.tsx
│   └── SmoothScroll.tsx      Lenis provider
├── lib/
│   ├── formations.ts         The shape and colour of every scene
│   ├── drawings.ts           Line drawings the particles settle into
│   ├── portrait.ts           Turns the photo into a 3D grid of code
│   ├── world.ts              Renderer, shaders and morphing
│   └── ambience.ts           Generated sound
└── data/
    ├── portfolio.ts          Profile, projects, experience, skills
    ├── tool-icons.ts         Logos that orbit in Tools
    └── social-icons.ts       Logos that orbit SocialLens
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
pnpm lint         # eslint
```

---

## Editing the content

Projects, roles and skills live in **`src/data/portfolio.ts`**. A new project also needs a formation
and colour under the same id in `src/lib/formations.ts`; line drawings go in `src/lib/drawings.ts`.
The Home and About text is in `src/components/Portfolio.tsx`, the lines of the intro are in `TEXT` in
`src/lib/formations.ts`, and the portrait is `public/me.webp` (a cut-out with a transparent background).

```ts
// Add a project
FEATURED_PROJECTS.push({
  id: 'my-project',
  number: '08',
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
- `next/image` with AVIF/WebP and per-breakpoint `sizes`
- Three.js loads after the text, and the page works without WebGL
- Rendering stops when the canvas is off screen; phones get fewer particles
- Full keyboard operation with visible focus rings
- Reduced motion skips the intro and holds every scene still

---

## License

© Yohannes Getu. The source is public for reference; the written content, résumé and project
imagery are not licensed for reuse. Tool and social logos come from
[Simple Icons](https://simpleicons.org) and remain trademarks of their owners.
