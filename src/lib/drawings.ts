/**
 * Line drawings that particles settle into. Coordinates run from -1.6 to 1.6 with y pointing up.
 * `base` draws in the neutral colour and `mark` in the project's accent; alpha sets the density.
 */
type Pen = {
  base: (alpha?: number) => void;
  mark: (alpha?: number) => void;
  line: (points: number[][], width?: number, close?: boolean) => void;
  box: (x: number, y: number, w: number, h: number, r?: number, width?: number) => void;
  fill: (x: number, y: number, w: number, h: number) => void;
  ring: (x: number, y: number, r: number, width?: number, from?: number, to?: number) => void;
  dot: (x: number, y: number, r: number) => void;
};

export const DRAWINGS = {
  // A hospital building.
  hospital: ({ base, mark, box, fill, line }: Pen) => {
    base(0.12);
    fill(-0.72, -1.25, 1.44, 2.6);
    fill(-1.5, -1.25, 0.78, 1.5);
    fill(0.72, -1.25, 0.78, 1.5);
    base();
    box(-0.72, -1.25, 1.44, 2.6);
    box(-1.5, -1.25, 0.78, 1.5);
    box(0.72, -1.25, 0.78, 1.5);
    line([[-1.6, -1.27], [1.6, -1.27]], 0.07);
    base(0.8);
    for (const y of [-0.72, -0.2]) for (const x of [-1.3, -1.0, 0.86, 1.16]) fill(x, y, 0.16, 0.24);
    for (const x of [-0.5, -0.08, 0.34]) fill(x, -0.12, 0.17, 0.26);
    mark();
    fill(-0.13, 0.38, 0.26, 0.78);
    fill(-0.39, 0.64, 0.78, 0.26);
    box(-0.2, -1.25, 0.4, 0.72);
  },
  // Candlesticks with a rising trend.
  market: ({ base, mark, fill, line }: Pen) => {
    base();
    line([[-1.5, 1.35], [-1.5, -1.25], [1.55, -1.25]], 0.05);
    const candles = [[-1.0, -0.45], [-0.75, -0.2], [-0.9, -0.5], [-0.55, 0.05], [-0.3, 0.3], [-0.4, -0.05], [0.0, 0.62]];
    candles.forEach(([low, high], i) => {
      const x = -1.2 + i * 0.41;
      base();
      fill(x - 0.12, low, 0.24, high - low);
      base();
      line([[x, low - 0.16], [x, high + 0.16]], 0.035);
    });
    mark();
    line([[-1.25, -0.1], [-0.75, 0.25], [-0.35, 0.02], [0.3, 0.72], [0.62, 0.5], [1.4, 1.35]], 0.08);
    line([[0.98, 1.32], [1.42, 1.38], [1.4, 0.92]], 0.08);
  },
  // A dashboard on a screen.
  dashboard: ({ base, mark, box, fill, line, ring }: Pen) => {
    base(0.05);
    fill(-1.55, -0.8, 3.1, 2.05);
    base();
    box(-1.55, -0.8, 3.1, 2.05, 0.12, 0.07);
    line([[0, -0.8], [0, -1.2]], 0.16);
    line([[-0.55, -1.25], [0.55, -1.25]], 0.08);
    base(0.7);
    [0.35, 0.6, 0.45, 0.8, 0.65].forEach((h, i) => fill(-1.32 + i * 0.27, -0.62, 0.17, h));
    base();
    ring(0.85, -0.2, 0.36, 0.1, 0.4, 5.2);
    mark();
    ring(0.85, -0.2, 0.36, 0.13, 5.3, 6.6);
    line([[-1.35, 0.65], [-0.85, 0.65], [-0.7, 0.95], [-0.5, 0.38], [-0.3, 1.05], [-0.1, 0.65], [0.35, 0.65], [0.5, 0.9], [0.65, 0.65], [1.35, 0.65]], 0.065);
  },
  // A CV with an approved badge.
  resume: ({ base, mark, box, fill, line, ring, dot }: Pen) => {
    base(0.06);
    fill(-1.05, -1.4, 1.9, 2.8);
    base();
    box(-1.05, -1.4, 1.9, 2.8, 0.1, 0.06);
    base(0.9);
    dot(-0.55, 0.92, 0.2);
    ring(-0.55, 0.36, 0.3, 0.12, 0.1, Math.PI - 0.1);
    line([[-0.05, 1.0], [0.55, 1.0]], 0.09);
    line([[-0.05, 0.72], [0.35, 0.72]], 0.06);
    for (const [y, x] of [[0.1, 0.55], [-0.18, 0.4], [-0.46, 0.55], [-0.74, 0.1], [-1.02, 0.0]]) line([[-0.8, y], [x, y]], 0.06);
    mark();
    ring(0.85, -0.9, 0.5, 0.09);
    line([[0.6, -0.9], [0.79, -1.1], [1.13, -0.7]], 0.11);
  },
  // A magnifying glass over a hashtag.
  lens: ({ base, mark, line, ring, dot }: Pen) => {
    base(0.05);
    dot(-0.25, 0.3, 1);
    base();
    ring(-0.25, 0.3, 1.02, 0.14);
    line([[0.52, -0.5], [1.4, -1.4]], 0.26);
    mark();
    line([[-0.38, 0.85], [-0.52, -0.25]], 0.11);
    line([[0.05, 0.85], [-0.09, -0.25]], 0.11);
    line([[-0.75, 0.52], [0.3, 0.52]], 0.11);
    line([[-0.8, 0.1], [0.25, 0.1]], 0.11);
  },
} satisfies Record<string, (pen: Pen) => void>;

/** Turns a drawing into a sampler of slightly extruded points. */
export function drawingPoints(name: keyof typeof DRAWINGS): () => [number, number, number, number] {
  const S = 640;
  const unit = S / 3.4;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  if (!c) return () => [0, 0, 0, 0];
  c.setTransform(unit, 0, 0, -unit, S / 2, S / 2);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const ink = (rgb: string) => (alpha = 1) => {
    c.fillStyle = c.strokeStyle = `rgba(${rgb}, ${alpha})`;
  };
  const line: Pen['line'] = (points, width = 0.06, close = false) => {
    c.lineWidth = width;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (close) c.closePath();
    c.stroke();
  };
  DRAWINGS[name]({
    base: ink('255, 255, 255'),
    mark: ink('255, 0, 0'),
    line,
    box: (x, y, w, h, r = 0, width = 0.06) => {
      c.lineWidth = width;
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.stroke();
    },
    fill: (x, y, w, h) => c.fillRect(x, y, w, h),
    ring: (x, y, r, width = 0.06, from = 0, to = Math.PI * 2) => {
      c.lineWidth = width;
      c.beginPath();
      c.arc(x, y, r, from, to);
      c.stroke();
    },
    dot: (x, y, r) => {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    },
  });
  const data = c.getImageData(0, 0, S, S).data;
  const plain: number[] = [];
  const marked: number[] = [];
  for (let i = 0; i < S * S; i++) {
    if (Math.random() * 255 < data[i * 4 + 3]) (data[i * 4 + 1] < 128 ? marked : plain).push(i);
  }
  return () => {
    const accent = Math.random() < 0.3 && marked.length > 0;
    const pool = accent ? marked : plain;
    const i = pool[Math.floor(Math.random() * pool.length)];
    // Just enough depth to feel solid; more would blur the lines when it turns.
    const z = Math.random() * 0.1 - 0.05;
    return [
      ((i % S) + Math.random() - S / 2) / unit,
      (S / 2 - Math.floor(i / S) - Math.random()) / unit,
      accent ? 0.09 : z,
      accent ? 1 : 0,
    ];
  };
}
