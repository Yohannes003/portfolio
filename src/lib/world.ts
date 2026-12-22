import {
  AdditiveBlending,
  CanvasTexture,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ACCENT, DUST, ON_PAGE, ORBITS, TEXT, build, type SceneId } from './formations';
import { DRIFTS, GLYPHS, loadPortrait, PORTRAIT_HEIGHT } from './portrait';

/*
 * One transition, `uMix` running 0 to 1:
 *   0.00 - 0.40  the old shape tears away, left edge first, along a smooth flow
 *   0.30 - 0.62  it hangs as a large, out-of-focus cloud and drifts across
 *   0.50 - 1.00  the flow lets go and everything snaps onto the new shape
 * `travel` in createWorld mirrors this maths, so a transition can be interrupted.
 */
const vertex = /* glsl */ `
  #define GLYPHS ${GLYPHS.length.toFixed(1)}
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute float aFromAccent;
  attribute float aToAccent;
  attribute float aDust;
  attribute float aOrbit;
  attribute vec3 aSeed;
  uniform float uMix, uTime, uSize, uStill, uFade, uSpan, uPhaseA, uPhaseB, uSpin;
  uniform float uPixelFrom, uPixelTo, uCell, uLens, uScan, uSpread, uOpacity;
  uniform vec3 uOrbitU[3], uOrbitV[3];
  uniform float uOrbitSpeed[3];
  uniform vec2 uPointer;
  varying float vAccent;
  varying float vAlpha;
  varying float vPixel;
  varying float vGlyph;

  vec3 flow(vec3 p, float s) {
    vec3 q = p * 0.5 + s;
    q += 0.8 * sin(q.yzx * 1.2 + s * 1.7);
    vec3 fold = (sin(q.yzx * 1.5 + s) + 0.45 * sin(q.zxy * 2.7 - s * 1.3)) * vec3(1.15, 0.8, 2.3);
    // Spreading outward keeps the cloud open instead of folding onto itself.
    return fold + p * vec3(0.45, 0.75, 0.2);
  }

  /** Carries a particle around its orbit; still particles pass through. */
  vec3 revolve(vec3 p) {
    if (abs(aOrbit) < 0.5) return p;
    if (aOrbit > 8.0) {
      // Pixels that come loose from the portrait and blow away, over and over.
      float k = fract(aSeed.y + uSpin * 0.09);
      return p + vec3(1.5 + aSeed.x, 0.5 * sin(aSeed.z * 20.0) + 0.35, 1.2 * (aSeed.z - 0.4)) * k * k;
    }
    int k = int(abs(aOrbit) + 0.5) - 1;
    vec3 u = uOrbitU[k];
    vec3 v = uOrbitV[k];
    float x = dot(p, u);
    float y = dot(p, v);
    float c = cos(uSpin * uOrbitSpeed[k]);
    float s = sin(uSpin * uOrbitSpeed[k]);
    p += u * (x * c - y * s - x) + v * (x * s + y * c - y);
    // Collected data falls from its source into the centre, over and over.
    if (aOrbit < 0.0) p *= 1.0 - 0.76 * fract(aSeed.y + uSpin * 0.7);
    return p;
  }

  void main() {
    vec3 goal = revolve(aTo);
    float sweep = clamp(aFrom.x / uSpan + 0.5, 0.0, 1.0);
    float o = clamp((uMix - sweep * 0.1) / 0.3, 0.0, 1.0);
    o = 1.0 - pow(1.0 - o, 3.0);
    float i = clamp((uMix - 0.5 - aSeed.x * 0.12) / 0.38, 0.0, 1.0);
    i = i * i * (3.0 - 2.0 * i);
    float t = smoothstep(0.3, 0.62, uMix);
    float loose = (1.0 - aDust * 0.75) * uSpread;
    vec3 jitter = (aSeed * 2.0 - 1.0) * vec3(0.6, 0.45, 1.3);
    vec3 p = mix(
      aFrom + (flow(aFrom, uPhaseA) + jitter) * o * loose,
      goal + (flow(goal, uPhaseB) + jitter) * (1.0 - i) * loose,
      t
    );
    p += sin(uTime * (0.4 + aSeed.y) + aSeed.zxy * 40.0) * (0.006 * (1.0 - uPixelTo * i) + aDust * 0.03) * uStill;

    float held = 1.0 - aDust;
    float pixel = mix(uPixelFrom * (1.0 - o), uPixelTo * i, t) * held;
    // A slow band of light passes over the portrait.
    float scan = exp(-pow((p.y - uScan) * 7.0, 2.0)) * uPixelTo * i * held;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec2 away = mv.xy - uPointer * -mv.z;
    float d = length(away);
    // The pointer pushes loose particles about, but only ever lights the portrait.
    float fixedInPlace = uPixelTo * i * held * (1.0 - step(8.0, aOrbit));
    mv.xy += normalize(away + 0.0001) * 0.16 * exp(-d * d * 9.0) * uStill * (1.0 - fixedInPlace);
    float torch = exp(-d * d * 5.0) * uPixelTo * i * held * uStill;

    // Cheap depth of field: out-of-focus particles grow and fade.
    float blur = min(abs(-mv.z - 6.0), 3.5);
    gl_PointSize = uSize * (0.55 + aSeed.y * 0.8) * (1.0 + blur * 0.95) / max(-mv.z, 0.6);
    vAlpha = (0.35 + aSeed.z * 0.65) / (1.0 + blur * blur * 1.1);
    vAlpha *= 0.86 + 0.14 * sin(uTime * 1.7 + aSeed.x * 60.0);
    vAlpha *= 1.0 - uFade * (1.0 - aDust);
    vAlpha *= mix(1.0, 0.55, aDust);
    // Spread out, the cloud covers far more screen, so each particle carries more light.
    vAlpha *= 1.0 + 1.3 * mix(o, 1.0 - i, t) * (1.0 - aDust);
    vAccent = mix(aFromAccent * (1.0 - o), aToAccent * i, t) * (1.0 - aDust);
    vPixel = pixel;
    vGlyph = 0.0;
    if (pixel > 0.001) {
      float side = uCell * length(modelViewMatrix[0].xyz) * uLens / max(-mv.z, 0.6);
      float gone = aOrbit > 8.0 ? fract(aSeed.y + uSpin * 0.09) : 0.0;
      float light = 1.0 - (t < 0.5 ? aFromAccent : aToAccent);
      gl_PointSize = mix(gl_PointSize, side * 1.06 * step(0.001, light), pixel);
      vAlpha = mix(vAlpha, 1.75 * (1.0 + scan * 0.5 + torch * 0.9) / uOpacity * (1.0 - gone) * (aOrbit > 8.0 ? smoothstep(0.0, 0.4, gone) : 1.0), pixel);
      // Character density does part of the shading, so the colour does less of it.
      vAccent = mix(vAccent, 1.0 - light, pixel);
      // Characters keep changing here and there, and all the time under the pointer.
      float beat = floor(uTime * mix(0.35, 7.0, step(0.55, torch)) + aSeed.x * 37.0);
      float pick = fract(sin(beat * 12.9898 + aSeed.z * 78.233) * 43758.5453);
      vGlyph = floor(clamp(pow(light, 0.7) * GLYPHS + (pick - 0.5) * 5.0, 0.0, GLYPHS - 1.0));
    }
    gl_Position = projectionMatrix * mv;
  }
`;

const fragment = /* glsl */ `
  #define GLYPHS ${GLYPHS.length.toFixed(1)}
  uniform vec3 uBase, uAccent;
  uniform sampler2D uGlyphs;
  uniform float uOpacity, uFlash;
  varying float vAccent;
  varying float vAlpha;
  varying float vPixel;
  varying float vGlyph;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.16, d);
    float ink = texture2D(uGlyphs, vec2((floor(vGlyph + 0.5) + gl_PointCoord.x) / GLYPHS, 1.0 - gl_PointCoord.y)).r;
    // A faint tile behind each character keeps the face readable from a distance.
    a = mix(a, 0.26 + 0.74 * ink, vPixel);
    vec3 c = mix(uBase, uAccent, vAccent);
    gl_FragColor = vec4(c * (1.0 + uFlash * 0.7), a * vAlpha * uOpacity);
  }
`;

/** Screen finish: colour fringing, torn scanlines during a change, dot mask, grain. */
const finish = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGlitch: { value: 0 },
    uSize: { value: new Vector2(1, 1) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime, uGlitch;
    uniform vec2 uSize;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main() {
      vec2 uv = vUv;
      float tick = floor(uTime * 24.0);
      float row = hash(vec2(floor(uv.y * 46.0), tick));
      float torn = step(0.8, row) * uGlitch;
      uv.x += (hash(vec2(row, tick)) - 0.5) * 0.07 * torn;
      vec2 split = vec2(0.0011 + 0.0075 * uGlitch, 0.0) * (0.4 + length(vUv - 0.5) * 1.4);
      vec3 c = vec3(
        texture2D(tDiffuse, uv + split).r,
        texture2D(tDiffuse, uv).g,
        texture2D(tDiffuse, uv - split).b
      );
      // Roll highlights off so dense shapes keep their texture and colour.
      c = 1.0 - exp(-c * 1.9);
      vec2 cell = fract(vUv * uSize / 4.0) - 0.5;
      c *= 1.0 - 0.2 * smoothstep(0.25, 0.7, length(cell));
      vec2 v = (vUv - vec2(0.5, 0.62)) * vec2(1.25, 1.45);
      c += mix(vec3(0.062, 0.058, 0.1), vec3(0.0196, 0.0196, 0.0275), smoothstep(0.0, 0.78, length(v)));
      c += torn * 0.025;
      c += (hash(vUv * uSize + fract(uTime) * 91.0) - 0.5) * 0.022;
      gl_FragColor = vec4(c, 1.0);
    }
  `,
};

/** The characters side by side, white on black, for the shader to cut from. */
function drawGlyphs(sheet: HTMLCanvasElement, font: string) {
  const size = 64;
  sheet.width = size * GLYPHS.length;
  sheet.height = size;
  const ctx = sheet.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, sheet.width, size);
  ctx.fillStyle = '#fff';
  ctx.font = `700 ${size}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  GLYPHS.forEach((glyph, i) => ctx.fillText(glyph, (i + 0.5) * size, size * 0.53));
}

/** Seconds a full change takes: unhurried in the intro, quick while browsing. */
const INTRO_DURATION = 2.1;
/** Seconds the camera takes to pull back from the close-up. */
const PULL_BACK = 3.6;
/** How much larger the portrait is in the close-up, and where the eyes are in it. */
const CLOSE_UP = 3.3;
const EYES = { x: -0.02, y: 0.215 * PORTRAIT_HEIGHT };
const DURATION = 1.75;
const INTRO: ReadonlySet<SceneId> = new Set<SceneId>(['name', 'hello', 'unseen', 'reveal']);

const CAMERA_Z = 6;

export interface World {
  go: (scene: SceneId) => void;
  /** Holds the portrait in extreme close-up, or pulls back from it. */
  closeUp: (on: boolean) => void;
  dispose: () => void;
}

export function createWorld(canvas: HTMLCanvasElement, first: SceneId, centred = false, portrait: string | null = null): World {
  const box = canvas.parentElement ?? document.body;
  const small = window.innerWidth < 768;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COUNT = small ? 16000 : 42000;
  const family = getComputedStyle(document.documentElement).getPropertyValue('--font-sans').trim();

  const mono = getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim() || 'monospace';
  const sheet = document.createElement('canvas');
  drawGlyphs(sheet, mono);
  const glyphs = new CanvasTexture(sheet);

  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 1.5);
  renderer.setPixelRatio(dpr);

  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 40);
  camera.position.z = CAMERA_Z;
  const group = new Group();
  scene.add(group);

  const from = new Float32Array(COUNT * 3);
  const fromAccent = new Float32Array(COUNT);
  const seed = Float32Array.from({ length: COUNT * 3 }, () => Math.random());
  for (let i = 0; i < COUNT; i++) {
    from[i * 3] = (Math.random() - 0.5) * 14;
    from[i * 3 + 1] = (Math.random() - 0.5) * 8;
    from[i * 3 + 2] = (Math.random() - 0.5) * 8;
  }
  const to = new Float32Array(from);
  const toAccent = new Float32Array(COUNT);
  const orbit = new Float32Array(COUNT);
  // Dust keeps its own place in space for the whole visit.
  const firstDust = Math.floor(COUNT * (1 - DUST));
  const dust = Float32Array.from({ length: COUNT }, (_, i) => (i >= firstDust ? 1 : 0));
  const home = new Float32Array(from);

  const geometry = new BufferGeometry();
  const attrs = {
    aFrom: new BufferAttribute(from, 3),
    aTo: new BufferAttribute(to, 3),
    aFromAccent: new BufferAttribute(fromAccent, 1),
    aToAccent: new BufferAttribute(toAccent, 1),
    aOrbit: new BufferAttribute(orbit, 1),
  };
  geometry.setAttribute('position', attrs.aFrom);
  for (const [key, attr] of Object.entries(attrs)) geometry.setAttribute(key, attr);
  geometry.setAttribute('aDust', new BufferAttribute(dust, 1));
  geometry.setAttribute('aSeed', new BufferAttribute(seed, 3));

  const uniforms = {
    uMix: { value: 1 },
    uTime: { value: 0 },
    uFade: { value: 0 },
    uFlash: { value: 0 },
    uSpan: { value: 8 },
    uPhaseA: { value: 1 },
    uPhaseB: { value: 1 },
    uSpin: { value: 0 },
    uOrbitU: { value: ORBITS.map((o) => new Vector3(...o.u)) },
    uOrbitV: { value: ORBITS.map((o) => new Vector3(...o.v)) },
    uOrbitSpeed: { value: ORBITS.map((o) => o.speed) },
    uSize: { value: 0 },
    uPixelFrom: { value: 0 },
    uPixelTo: { value: 0 },
    uCell: { value: 0.02 },
    uLens: { value: 1000 },
    uScan: { value: 9 },
    uSpread: { value: 1 },
    uGlyphs: { value: glyphs },
    uStill: { value: still ? 0 : 1 },
    uOpacity: { value: small ? 0.5 : 0.36 },
    uPointer: { value: new Vector2(9, 9) },
    uBase: { value: new Color('#d9d8ff') },
    uAccent: { value: new Color(ACCENT[first]) },
  };
  const material = new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  group.add(points);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(256, 256), small ? 0.26 : 0.32, 0.5, 0.5);
  composer.addPass(bloom);
  const screen = new ShaderPass(finish);
  composer.addPass(screen);

  let current = first;
  let ready = false;
  let viewW = 8;
  let viewH = 5;
  const place = { x: 0, y: 0, s: 1 };
  const accentTarget = new Color(ACCENT[first]);

  /** 1 in close-up, 0 at rest. `pull` runs 0 to 1 while the camera pulls back. */
  let zoom = 0;
  let pull = 1;

  const layout = () => {
    const wide = viewW > viewH * 1.05;
    if (current === 'home') {
      // Upright screens keep the picture above the words, whatever their height.
      const room = 1 - 270 / Math.max(500, box.clientHeight);
      const rest = wide ? 0.92 : Math.min((room * viewH) / PORTRAIT_HEIGHT, viewW / 3.3);
      const near = CLOSE_UP * (wide ? 1 : 0.62);
      const s = rest * Math.pow(near / rest, zoom);
      const restY = wide ? 0.24 : viewH * (0.5 - 48 / Math.max(500, box.clientHeight)) - (PORTRAIT_HEIGHT / 2) * rest;
      // The eyes stay on course while everything else falls away around them.
      const path = (s - rest) / (near - rest);
      Object.assign(place, { x: -EYES.x * s * path, y: restY * (1 - path) - EYES.y * s * path, s });
      return;
    }
    if (centred || ON_PAGE.has(current)) {
      Object.assign(place, { x: 0, y: 0, s: 1 });
    } else if (TEXT[current]) {
      const y = current === 'name' ? 0.1 : current === 'contact' || current === 'work' ? 0.2 : 0;
      Object.assign(place, { x: 0, y: viewH * y, s: 1 });
    } else if (wide) Object.assign(place, { x: viewW * 0.23, y: 0, s: Math.min(1, viewW / 7.6) });
    else Object.assign(place, { x: 0, y: viewH * 0.23, s: Math.min(0.62, viewW / 4.4) });
  };

  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const smooth = (v: number) => v * v * (3 - 2 * v);
  const REACH = [1.15, 0.8, 2.3];
  const SCATTER = [0.6, 0.45, 1.3];
  const flow = (x: number, y: number, z: number, s: number, out: number[]) => {
    const px = x * 0.5 + s;
    const py = y * 0.5 + s;
    const pz = z * 0.5 + s;
    const qx = px + 0.8 * Math.sin(py * 1.2 + s * 1.7);
    const qy = py + 0.8 * Math.sin(pz * 1.2 + s * 1.7);
    const qz = pz + 0.8 * Math.sin(px * 1.2 + s * 1.7);
    out[0] = (Math.sin(qy * 1.5 + s) + 0.45 * Math.sin(qz * 2.7 - s * 1.3)) * REACH[0] + x * 0.45;
    out[1] = (Math.sin(qz * 1.5 + s) + 0.45 * Math.sin(qx * 2.7 - s * 1.3)) * REACH[1] + y * 0.75;
    out[2] = (Math.sin(qx * 1.5 + s) + 0.45 * Math.sin(qy * 2.7 - s * 1.3)) * REACH[2] + z * 0.2;
  };

  /** Bake wherever the particles are now into `aFrom`, so interrupts are smooth. */
  const travel = () => {
    for (let n = 0; n < COUNT; n++) {
      if (!orbit[n]) continue;
      const j = n * 3;
      if (orbit[n] === DRIFTS) {
        const k = seed[j + 1] + uniforms.uSpin.value * 0.09;
        const kk = (k - Math.floor(k)) ** 2;
        to[j] += (1.5 + seed[j]) * kk;
        to[j + 1] += (0.5 * Math.sin(seed[j + 2] * 20) + 0.35) * kk;
        to[j + 2] += 1.2 * (seed[j + 2] - 0.4) * kk;
        continue;
      }
      const { u, v, speed } = ORBITS[Math.abs(orbit[n]) - 1];
      const x = to[j] * u[0] + to[j + 1] * u[1] + to[j + 2] * u[2];
      const y = to[j] * v[0] + to[j + 1] * v[1] + to[j + 2] * v[2];
      const c = Math.cos(uniforms.uSpin.value * speed);
      const s = Math.sin(uniforms.uSpin.value * speed);
      for (let d = 0; d < 3; d++) to[j + d] += u[d] * (x * c - y * s - x) + v[d] * (x * s + y * c - y);
      if (orbit[n] < 0) {
        const fall = seed[j + 1] + uniforms.uSpin.value * 0.7;
        for (let d = 0; d < 3; d++) to[j + d] *= 1 - 0.76 * (fall - Math.floor(fall));
      }
    }
    const m = uniforms.uMix.value;
    const t = smooth(clamp((m - 0.3) / 0.32));
    const span = uniforms.uSpan.value;
    const a = [0, 0, 0];
    const b = [0, 0, 0];
    for (let n = 0; n < COUNT; n++) {
      const j = n * 3;
      if (m >= 1) {
        from[j] = to[j];
        from[j + 1] = to[j + 1];
        from[j + 2] = to[j + 2];
        fromAccent[n] = toAccent[n];
        continue;
      }
      const o = 1 - Math.pow(1 - clamp((m - clamp(from[j] / span + 0.5) * 0.1) / 0.3), 3);
      const i = smooth(clamp((m - 0.5 - seed[j] * 0.12) / 0.38));
      const loose = (1 - dust[n] * 0.75) * uniforms.uSpread.value;
      flow(from[j], from[j + 1], from[j + 2], uniforms.uPhaseA.value, a);
      flow(to[j], to[j + 1], to[j + 2], uniforms.uPhaseB.value, b);
      for (let k = 0; k < 3; k++) {
        const jitter = (seed[j + k] * 2 - 1) * SCATTER[k];
        const start = from[j + k] + (a[k] + jitter) * o * loose;
        const end = to[j + k] + (b[k] + jitter) * (1 - i) * loose;
        from[j + k] = start + (end - start) * t;
      }
      fromAccent[n] = fromAccent[n] * (1 - o) * (1 - t) + toAccent[n] * i * t;
    }
  };

  const go = (next: SceneId) => {
    travel();
    riders.get(current)?.forEach((el) => (el.style.opacity = '0'));
    current = next;
    const wide = viewW > viewH * 1.05;
    const formation = build(next, COUNT, family, viewW * (wide ? (next === 'name' ? 0.36 : next === 'work' ? 0.46 : 0.56) : 0.84), {
      w: viewW,
      h: viewH,
    }, riders.get(next)?.length ?? 0);
    to.set(formation.position);
    to.set(home.subarray(firstDust * 3), firstDust * 3);
    toAccent.set(formation.accent);
    orbit.set(formation.orbit);
    orbit.fill(0, firstDust);
    uniforms.uSpin.value = 0;
    uniforms.uPixelFrom.value = uniforms.uPixelTo.value * smooth(clamp((uniforms.uMix.value - 0.5) / 0.38));
    uniforms.uPixelTo.value = formation.cell ? 1 : 0;
    if (formation.cell) uniforms.uCell.value = formation.cell;
    for (const attr of Object.values(attrs)) attr.needsUpdate = true;
    uniforms.uMix.value = still ? 1 : 0;
    uniforms.uPhaseA.value = uniforms.uPhaseB.value;
    uniforms.uPhaseB.value = Math.random() * 12;
    uniforms.uSpan.value = viewW * 0.7;
    accentTarget.set(ACCENT[next]);
    layout();
  };

  const resize = () => {
    const w = box.clientWidth;
    const h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
    screen.uniforms.uSize.value.set(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const before = viewW;
    const beforeH = viewH;
    viewH = 2 * CAMERA_Z * Math.tan((camera.fov * Math.PI) / 360);
    viewW = viewH * camera.aspect;
    uniforms.uLens.value = (h * dpr) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    uniforms.uSize.value = Math.min(h, 1000) * dpr * 0.0165;
    layout();
    const moved = Math.abs(before - viewW) > 0.3 || Math.abs(beforeH - viewH) > 0.3;
    if (ready && moved && (TEXT[current] || ON_PAGE.has(current))) go(current);
  };

  const pointer = new Vector2(0, 0);
  const tan = Math.tan((camera.fov * Math.PI) / 360);
  const onPointer = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    uniforms.uPointer.value.set(pointer.x * tan * camera.aspect, pointer.y * tan);
  };

  let baseY = 0;
  const spot = new Vector3();
  /** The scrolling section that belongs to the current scene, for those with an atom above a list. */
  const stage = () => {
    if (centred) return null;
    if (current.startsWith('job-')) return document.getElementById('experience');
    return current === 'tools' ? document.getElementById('tools') : null;
  };

  /** Page elements that ride the orbits of a scene. */
  const riders = new Map<SceneId, HTMLElement[]>();
  if (!centred) {
    document.querySelectorAll<HTMLElement>('[data-rides]').forEach((el) => {
      const id = el.dataset.rides as SceneId;
      riders.set(id, [...(riders.get(id) ?? []), el]);
    });
  }

  /** Pins page elements to the orbits, larger and brighter at the front. */
  const placeRiders = (elements: HTMLElement[]) => {
    group.updateMatrixWorld();
    camera.updateMatrixWorld();
    const scale = group.scale.x;
    const formed = smooth(clamp((uniforms.uMix.value - 0.68) / 0.28));
    for (const el of elements) {
      const { u, v, radius, speed } = ORBITS[Number(el.dataset.orbit) - 1];
      const a = Number(el.dataset.angle) + uniforms.uSpin.value * speed;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      spot.set(u[0] * x + v[0] * y, u[1] * x + v[1] * y, u[2] * x + v[2] * y).applyMatrix4(group.matrixWorld);
      const near = clamp((spot.z / (radius * scale) + 1) / 2);
      spot.project(camera);
      const px = ((spot.x + 1) / 2) * box.clientWidth;
      const py = ((1 - spot.y) / 2) * box.clientHeight;
      const size = (0.84 + near * 0.32) * (0.4 + scale * 0.6);
      el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -50%) scale(${size.toFixed(3)})`;
      el.style.opacity = ((0.72 + near * 0.28) * formed).toFixed(2);
      el.style.zIndex = String(Math.round(near * 20));
    }
  };

  let raf = 0;
  let last = performance.now();
  let visible = true;
  const frame = (now: number) => {
    raf = visible ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const ease = still ? 1 : 1 - Math.exp(-dt * 3.4);
    if (!still) {
      uniforms.uTime.value += dt;
      // Slower when logos ride along, so they can be read.
      uniforms.uSpin.value += dt * (riders.has(current) ? 0.4 : 1);
    }
    uniforms.uMix.value = Math.min(1, uniforms.uMix.value + dt / (INTRO.has(current) || zoom === 1 ? INTRO_DURATION : DURATION));
    if (pull < 1) {
      pull = Math.min(1, pull + dt / PULL_BACK);
      zoom = 1 - pull * pull * pull * (pull * (pull * 6 - 15) + 10);
      layout();
    }
    uniforms.uScan.value = still ? 9 : 2.6 - ((uniforms.uTime.value * 0.9) % 9);
    uniforms.uAccent.value.lerp(accentTarget, ease);
    // The pull-back is already eased, so it is followed exactly.
    // Going into the close-up, the last line breaks apart before the camera moves.
    const waiting = zoom === 1 && pull === 1 && uniforms.uMix.value < 0.3;
    const follow = pull < 1 ? 1 : waiting ? 0 : ease;
    group.position.x += (place.x - group.position.x) * follow;
    baseY += (place.y - baseY) * follow;
    // On phones these atoms sit above a long list and scroll away with it.
    const tall = viewW <= viewH * 1.05;
    const scrolled = tall ? (stage()?.scrollTop ?? 0) : 0;
    group.position.y = baseY + (scrolled / box.clientHeight) * viewH;
    group.scale.setScalar(group.scale.x + (place.s - group.scale.x) * follow);
    // In close-up the group is enlarged; keep the loose cloud on screen.
    uniforms.uSpread.value = 1 / Math.max(1, group.scale.x);
    const time = uniforms.uTime.value;
    const m = uniforms.uMix.value;
    const onPage = !centred && ON_PAGE.has(current);
    // Once particles have landed on the page's text they hand over to it.
    const fade = onPage ? smooth(clamp((m - 0.84) / 0.16)) : 0;
    uniforms.uFade.value = onPage ? fade : uniforms.uFade.value * Math.max(0, 1 - dt * 9);
    const kick = m < 1 ? Math.exp(-m * 13) : 0;
    const land = Math.exp(-Math.pow((m - 0.9) / 0.05, 2));
    uniforms.uFlash.value = still ? 0 : kick + land * 0.3;
    screen.uniforms.uGlitch.value = still ? 0 : kick + land * 0.14;
    screen.uniforms.uTime.value = time;
    const spin = onPage ? 0 : TEXT[current] ? 0.05 : current === 'home' ? 0.1 : 0.42;
    const turn = current === 'home' && !still ? pointer.x * 0.22 * (1 - zoom) : 0;
    const drift = onPage ? 0 : 1;
    group.rotation.y += (Math.sin(time * 0.28) * spin + turn - group.rotation.y) * ease;
    group.rotation.x += (Math.cos(time * 0.21) * spin * 0.25 - group.rotation.x) * ease;
    if (!still) {
      camera.position.x += (pointer.x * 0.22 * drift - camera.position.x) * ease;
      camera.position.y += (pointer.y * 0.14 * drift - camera.position.y) * ease;
    }
    camera.lookAt(0, 0, 0);
    composer.render();
    const elements = riders.get(current);
    if (elements) placeRiders(elements);
  };

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  });
  const ro = new ResizeObserver(resize);
  let disposed = false;

  resize();
  // Text is sampled from the web font, so wait for it before the first shape.
  Promise.all([
    document.fonts.load(`600 80px ${family}`).catch(() => []),
    portrait ? loadPortrait(portrait).catch(() => undefined) : undefined,
    document.fonts.load(`700 55px ${mono}`).catch(() => []),
  ])
    .then(() => {
      if (disposed) return;
      // The canvas is resized again here, now that the font has arrived.
      drawGlyphs(sheet, mono);
      glyphs.needsUpdate = true;
      ready = true;
      go(current);
    });
  baseY = place.y;
  group.position.set(place.x, place.y, 0);
  ro.observe(box);
  io.observe(canvas);
  window.addEventListener('pointermove', onPointer, { passive: true });

  return {
    go: (next) => {
      if (next !== current) go(next);
    },
    closeUp: (on) => {
      if (on) {
        zoom = 1;
        pull = 1;
      } else if (zoom === 1) {
        if (still || current !== 'home') zoom = 0;
        else pull = 0;
      }
      layout();
    },
    dispose: () => {
      disposed = true;
      visible = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      geometry.dispose();
      material.dispose();
      glyphs.dispose();
      bloom.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
