import { DRAWINGS, drawingPoints } from './drawings';
import { portraitCode } from './portrait';

/** Particle formations. Each writes xyz plus an accent weight per particle. */

export type SceneId =
  | 'name'
  | 'hello'
  | 'unseen'
  | 'reveal'
  | 'home'
  | 'about'
  | 'work'
  | 'westpharma'
  | 'enatcare'
  | 'hospital-platform'
  | 'marketpulse'
  | 'pulseboard'
  | 'talentlens'
  | 'sociallens'
  | 'job-revelo'
  | 'job-turing'
  | 'job-insa'
  | 'job-blulabs'
  | 'tools'
  | 'contact';

export interface Formation {
  position: Float32Array;
  accent: Float32Array;
  /** 0 for a still particle, otherwise the number of the orbit in ORBITS it travels on. Negative: falls inward. */
  orbit: Float32Array;
  /** Size of one character, for scenes drawn in code. */
  cell?: number;
}

type Point = [x: number, y: number, z: number, accent?: number];

export const TEXT: Partial<Record<SceneId, string[]>> = {
  name: ['yohannes'],
  hello: ['I’m Yohannes.'],
  unseen: ['I build the part', 'you never see.'],
  reveal: ['Until now.'],
  work: ['my work'],
  contact: ['say hello'],
};

/** Scenes where the particles land on the page's own text, then fade into it. */
export const ON_PAGE: ReadonlySet<SceneId> = new Set<SceneId>(['about']);

/** Share of the particles that stay loose in the background. */
export const DUST = 0.1;

export const ACCENT: Record<SceneId, string> = {
  name: '#a9a6ff',
  hello: '#a9a6ff',
  unseen: '#a9a6ff',
  reveal: '#a9a6ff',
  // The dark end of the portrait's greys.
  home: '#07060d',
  about: '#a9a6ff',
  work: '#a9a6ff',
  westpharma: '#5fe0a8',
  enatcare: '#ff8f7a',
  'hospital-platform': '#6f9bff',
  marketpulse: '#ff7d52',
  pulseboard: '#5fd8ff',
  talentlens: '#b583ff',
  sociallens: '#ff6fae',
  'job-revelo': '#5fe0a8',
  'job-turing': '#b583ff',
  'job-insa': '#ffb861',
  'job-blulabs': '#6f9bff',
  tools: '#8fb4ff',
  contact: '#a9a6ff',
};

const TAU = Math.PI * 2;
const rnd = Math.random;
const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;

function onSphere(radius: number): [number, number, number] {
  const z = rnd() * 2 - 1;
  const a = rnd() * TAU;
  const s = Math.sqrt(1 - z * z);
  return [Math.cos(a) * s * radius, Math.sin(a) * s * radius, z * radius];
}

function between(a: number[], b: number[], spread: number): Point {
  const t = rnd();
  return [
    a[0] + (b[0] - a[0]) * t + gauss() * spread,
    a[1] + (b[1] - a[1]) * t + gauss() * spread,
    a[2] + (b[2] - a[2]) * t + gauss() * spread,
  ];
}

// Evenly spread over a small sphere, plus one in the middle.
const PROTONS = Array.from({ length: 13 }, (_, i) => {
  if (i === 12) return [0, 0, 0];
  const y = 1 - (2 * (i + 0.5)) / 12;
  const r = Math.sqrt(1 - y * y);
  const a = i * 2.39996;
  return [Math.cos(a) * r * 0.5, y * 0.5, Math.sin(a) * r * 0.5];
});

/** One heartbeat, left to right. */
const BEAT = [
  [-1.7, 0], [-0.75, 0], [-0.58, 0.2], [-0.4, 0], [-0.26, -0.22], [-0.02, 0.9], [0.22, -0.62], [0.38, 0], [0.62, 0.24], [0.82, 0], [1.7, 0],
];

/** The outline of a medical cross. */
const CROSS = [
  [-0.46, 1.3], [0.46, 1.3], [0.46, 0.46], [1.3, 0.46], [1.3, -0.46], [0.46, -0.46], [0.46, -1.3],
  [-0.46, -1.3], [-0.46, -0.46], [-1.3, -0.46], [-1.3, 0.46], [-0.46, 0.46], [-0.46, 1.3],
];

/** A random spot on a path, spread evenly along its length. */
function along(path: number[][]): [number, number] {
  const lengths = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i][0], y - path[i][1]));
  let left = rnd() * lengths.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
  const t = left / lengths[i];
  return [path[i][0] + (path[i + 1][0] - path[i][0]) * t, path[i][1] + (path[i + 1][1] - path[i][1]) * t];
}

const LAYERS = [3, 5, 5, 2].map((size, layer) =>
  Array.from({ length: size }, (_, i) => [
    (layer - 1.5) * 0.95,
    (i - (size - 1) / 2) * 0.62,
    Math.sin(i * 2.1 + layer) * 0.35,
  ])
);

/** Scenes that are line drawings. */
const DRAWN: Partial<Record<SceneId, keyof typeof DRAWINGS>> = {
  'hospital-platform': 'hospital',
  marketpulse: 'market',
  pulseboard: 'dashboard',
  talentlens: 'resume',
  sociallens: 'lens',
};

/** Projects that collect data: particles stream from what orbits them into the centre. */
const STREAMS: ReadonlySet<SceneId> = new Set<SceneId>(['sociallens', 'marketpulse', 'pulseboard']);

const shapes: Partial<Record<SceneId, () => Point>> = {
  // A capsule, half of it coloured, tilted.
  westpharma: () => {
    const R = 0.62;
    const L = 1.05;
    let x: number, y: number, z: number;
    if (rnd() < 0.56) {
      const a = rnd() * TAU;
      [x, y, z] = [(rnd() * 2 - 1) * L, Math.cos(a) * R, Math.sin(a) * R];
    } else {
      [x, y, z] = onSphere(R);
      x += x > 0 ? L : -L;
    }
    if (Math.abs(x) < 0.035) x = 0.035;
    const c = Math.cos(0.6);
    const s = Math.sin(0.6);
    return [x * c - y * s, x * s + y * c, z, x > 0 ? 1 : 0];
  },
  // A small heart held inside a larger one.
  enatcare: () => {
    const t = rnd() * TAU;
    const small = rnd() < 0.3;
    const edge = small ? Math.sqrt(rnd()) : rnd() < 0.45 ? 1 - Math.abs(gauss()) * 0.02 : Math.pow(rnd(), 0.35);
    const scale = small ? 0.032 : 0.088;
    const depth = Math.sqrt(Math.max(0, 1 - edge * edge)) * (small ? 0.22 : 0.62) * (rnd() < 0.5 ? -1 : 1);
    return [
      16 * Math.pow(Math.sin(t), 3) * edge * scale,
      (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * edge * scale + (small ? 0.02 : 0.15),
      depth,
      small ? 1 : 0,
    ];
  },
  // INSA: a shield with a keyhole.
  'job-insa': () => {
    const half = (y: number) => (y > 0 ? 1.05 : 1.05 * Math.sqrt(Math.max(0, 1 - Math.pow(-y / 1.45, 2.2))));
    const pick = rnd();
    if (pick < 0.2) {
      const a = rnd() * TAU;
      const r = Math.sqrt(rnd()) * 0.2;
      const stem = rnd();
      return rnd() < 0.5
        ? [Math.cos(a) * r, 0.18 + Math.sin(a) * r, 0.42, 1]
        : [(rnd() * 2 - 1) * (0.08 + stem * 0.09), 0.08 - stem * 0.48, 0.42, 1];
    }
    const y = 1.05 - Math.pow(rnd(), 0.95) * 2.5;
    const w = half(y);
    if (pick < 0.5) {
      const side = rnd() < 0.5 ? -1 : 1;
      if (rnd() < 0.28) {
        const x = rnd() * 2 - 1;
        return [x * 1.05, 1.05 + 0.16 * (1 - Math.abs(x)), gauss() * 0.05, 1];
      }
      return [side * w + gauss() * 0.02, y, gauss() * 0.05, 1];
    }
    const x = rnd() * 2 - 1;
    return [x * w, y, 0.36 * (1 - x * x) * (rnd() < 0.7 ? 1 : -1)];
  },
  // BLULABS: a medical cross with a heartbeat running through it.
  'job-blulabs': () => {
    const pick = rnd();
    if (pick < 0.3) {
      const [x, y] = along(BEAT);
      return [x + gauss() * 0.025, y + gauss() * 0.025, 0.34 + gauss() * 0.03, 1];
    }
    if (pick < 0.72) {
      const [x, y] = along(CROSS);
      const z = rnd() < 0.85 ? (rnd() < 0.5 ? 0.26 : -0.26) : (rnd() * 2 - 1) * 0.26;
      return [x + gauss() * 0.012, y + gauss() * 0.012, z];
    }
    const long = (rnd() * 2 - 1) * 1.3;
    const short = (rnd() * 2 - 1) * 0.46;
    const z = rnd() < 0.5 ? 0.26 : -0.26;
    return rnd() < 0.5 ? [short, long, z] : [long, short, z];
  },
  // Turing: a neural network.
  'job-turing': () => {
    const layer = Math.floor(rnd() * LAYERS.length);
    const from = LAYERS[layer][Math.floor(rnd() * LAYERS[layer].length)];
    if (rnd() < 0.5 && layer < LAYERS.length - 1) {
      const to = LAYERS[layer + 1][Math.floor(rnd() * LAYERS[layer + 1].length)];
      return between(from, to, 0.008);
    }
    const [x, y, z] = onSphere(0.17);
    return [from[0] + x, from[1] + y, from[2] + z, 1];
  },
  // A packed nucleus. The logos on the page are its electrons.
  tools: () => {
    const n = Math.floor(rnd() * PROTONS.length);
    const [cx, cy, cz] = PROTONS[n];
    const [x, y, z] = onSphere(0.19);
    return [cx * 0.72 + x, cy * 0.72 + y, cz * 0.72 + z, n % 3 ? 1 : 0];
  },
};

function textPoints(lines: string[], family: string, width: number): () => Point {
  const W = 1400;
  const lineH = 230;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = lineH * lines.length + 60;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return () => [0, 0, 0];
  let size = 200;
  const font = () => `600 ${size}px ${family}, system-ui, sans-serif`;
  ctx.font = font();
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  size = Math.min(210, (size * W * 0.96) / widest);
  ctx.font = font();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  const gap = size * 1.08;
  lines.forEach((l, i) =>
    ctx.fillText(l, W / 2, canvas.height / 2 + (i - (lines.length - 1) / 2) * gap)
  );
  const drawn = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const data = ctx.getImageData(0, 0, W, canvas.height).data;
  const lit: number[] = [];
  for (let i = 0; i < W * canvas.height; i++) if (data[i * 4 + 3] > 130) lit.push(i);
  const scale = width / drawn;
  return () => {
    const i = lit[Math.floor(rnd() * lit.length)];
    return [
      ((i % W) + rnd() - W / 2) * scale,
      (canvas.height / 2 - Math.floor(i / W) - rnd()) * scale,
      gauss() * 0.05,
      rnd() < 0.18 ? 1 : 0,
    ];
  };
}

/** Revelo: code braces with some depth, around three bright dots. */
function bracePoints(family: string): () => Point {
  const glyph = textPoints(['{   }'], family, 2.7);
  return () => {
    if (rnd() < 0.2) {
      const [x, y, z] = onSphere(0.13);
      return [(Math.floor(rnd() * 3) - 1) * 0.42 + x, y, z, 1];
    }
    const [x, y] = glyph();
    return [x, y, (rnd() < 0.7 ? (rnd() < 0.5 ? -1 : 1) : rnd() * 2 - 1) * 0.17];
  };
}

/** Samples the section's text exactly where the browser laid it out. */
function pagePoints(scene: SceneId, viewW: number, viewH: number): () => Point {
  const root = document.querySelector(`#${scene} [data-particle-text]`);
  const W = window.innerWidth;
  const H = window.innerHeight;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const lit: number[] = [];
  const face: number[] = [];
  if (root && ctx) {
    ctx.fillStyle = '#fff';
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (walker.nextNode()) {
      const node = walker.currentNode;
      ctx.font = getComputedStyle(node.parentElement!).font;
      for (const word of (node.textContent ?? '').matchAll(/\S+/g)) {
        range.setStart(node, word.index);
        range.setEnd(node, word.index + word[0].length);
        const box = range.getBoundingClientRect();
        ctx.fillText(word[0], box.left, box.top + ctx.measureText(word[0]).fontBoundingBoxAscent);
      }
    }
    const data = ctx.getImageData(0, 0, W, H).data;
    for (let i = 0; i < W * H; i++) if (data[i * 4 + 3] > 110) lit.push(i);

    // The portrait is drawn too: brighter pixels attract more particles.
    const photo = root.querySelector<HTMLImageElement>('[data-particle-photo] img');
    const frame = photo?.getBoundingClientRect();
    if (photo?.complete && photo.naturalWidth && frame?.width) {
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(photo, frame.left, frame.top, frame.width, frame.height);
      const pixels = ctx.getImageData(0, 0, W, H).data;
      for (let i = 0; i < W * H; i++) {
        const light = pixels[i * 4] / 255;
        if (pixels[i * 4 + 3] > 140 && rnd() < 0.04 + light * light) face.push(i);
      }
    }
  }
  if (!lit.length) return () => [gauss() * viewW * 0.5, gauss() * viewH * 0.5, gauss()];
  return () => {
    const pool = face.length && rnd() < 0.55 ? face : lit;
    const i = pool[Math.floor(rnd() * pool.length)];
    return [(((i % W) + rnd()) / W - 0.5) * viewW, (0.5 - (Math.floor(i / W) + rnd()) / H) * viewH, 0];
  };
}

/** Projects are drawn as atoms: their shape is the nucleus, with three electrons circling it. */
const ATOMS: ReadonlySet<SceneId> = new Set<SceneId>([
  'westpharma',
  'enatcare',
  'hospital-platform',
  'marketpulse',
  'pulseboard',
  'talentlens',
  'sociallens',
  'tools',
  'job-revelo',
  'job-turing',
  'job-insa',
  'job-blulabs',
]);
const NUCLEUS = 0.66;
const ORBIT_SHARE = 0.24;

interface Orbit {
  radius: number;
  /** Radians per second; the sign is the direction. */
  speed: number;
  /** Two axes spanning the orbit's plane. */
  u: number[];
  v: number[];
}

function makeOrbit(radius: number, tilt: number, flatten: number, speed: number): Orbit {
  return {
    radius,
    speed,
    u: [Math.cos(tilt), Math.sin(tilt), 0],
    v: [-Math.sin(tilt) * flatten, Math.cos(tilt) * flatten, Math.sqrt(1 - flatten * flatten)],
  };
}

/** Three orbits that cross like an atom. */
export const ORBITS: Orbit[] = [
  makeOrbit(1.8, 0.26, 0.36, 0.65),
  makeOrbit(1.8, 0.26 + Math.PI / 3, 0.36, -0.75),
  makeOrbit(1.8, 0.26 + (Math.PI * 2) / 3, 0.36, 0.85),
];

function orbitPoint(orbit: number, bare: boolean): Point {
  const { u, v, radius, speed } = ORBITS[orbit - 1];
  const pick = rnd();
  const start = orbit * 2.1;
  let angle = rnd() * TAU;
  let spread = 0.008;
  let accent = 0;
  if (bare) {
    // The logos take the place of the glowing electrons.
  } else if (pick < 0.22) {
    angle = start;
    spread = 0.06;
    accent = 1;
  } else if (pick < 0.6) {
    const back = Math.pow(rnd(), 1.8) * 1.7;
    angle = start - back * Math.sign(speed);
    spread = 0.03 * (1 - back / 1.8) + 0.006;
    accent = 1;
  }
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;
  return [
    u[0] * x + v[0] * y + gauss() * spread,
    u[1] * x + v[1] * y + gauss() * spread,
    u[2] * x + v[2] * y + gauss() * spread,
    accent,
  ];
}

/** Where page element `index` of `count` starts, spread over the three orbits. */
export function riderSpot(index: number, count: number): { orbit: number; angle: number } {
  return {
    orbit: (index % 3) + 1,
    angle: (Math.floor(index / 3) / Math.ceil(count / 3)) * TAU + ((index % 3) + 1) * 2.1,
  };
}

/** A particle on its way from something in orbit to the centre. The shader moves it inward. */
function streamPoint(riders: number): { orbit: number; point: Point } {
  const { orbit, angle } = riderSpot(Math.floor(rnd() * Math.max(3, riders)), Math.max(3, riders));
  const { u, v, radius } = ORBITS[orbit - 1];
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;
  return {
    orbit: -orbit,
    point: [
      u[0] * x + v[0] * y + gauss() * 0.07,
      u[1] * x + v[1] * y + gauss() * 0.07,
      u[2] * x + v[2] * y + gauss() * 0.07,
      1,
    ],
  };
}

/** `width` is the world-space width text should fill; `riders` is how many page elements orbit. */
export function build(
  scene: SceneId,
  count: number,
  family: string,
  width: number,
  view: { w: number; h: number },
  riders: number
): Formation {
  if (scene === 'home') return portraitCode(count);
  const position = new Float32Array(count * 3);
  const accent = new Float32Array(count);
  const orbit = new Float32Array(count);
  const atom = ATOMS.has(scene);
  const drawn = DRAWN[scene];
  // Drawings need most of the particles, so the rings behind them stay faint.
  const rings = drawn ? (riders > 0 ? 0.1 : 0.17) : ORBIT_SHARE;
  const lines = TEXT[scene];
  const next = ON_PAGE.has(scene)
    ? pagePoints(scene, view.w, view.h)
    : drawn
      ? drawingPoints(drawn)
    : scene === 'job-revelo'
      ? bracePoints(family)
    : lines
      ? textPoints(lines, family, width)
      : shapes[scene]!;
  for (let i = 0; i < count; i++) {
    if (atom && rnd() < rings) orbit[i] = 1 + Math.floor(rnd() * 3);
    let p = orbit[i] ? orbitPoint(orbit[i], riders > 0) : next();
    if (!orbit[i] && STREAMS.has(scene) && rnd() < 0.13) {
      const stream = streamPoint(riders);
      orbit[i] = stream.orbit;
      p = stream.point;
    }
    const k = atom && !orbit[i] && scene !== 'tools' ? (drawn ? 0.76 : NUCLEUS) : 1;
    position.set([p[0] * k, p[1] * k, p[2] * k], i * 3);
    accent[i] = p[3] ?? 0;
  }
  return { position, accent, orbit };
}
