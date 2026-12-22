/**
 * Turns the cut-out portrait into a grid of code characters with depth.
 * Accent carries the darkness of each one, so the scene's accent colour is its black.
 */
/** Characters from sparse to dense: shadows get dots, highlights get blocks of code. */
export const GLYPHS = ['.', ':', '-', ';', '/', '<', '>', '+', '=', '1', '{', '}', '0', '$', '&', '#'];

/** Share of the particles that blow away from the edge. */
const LOOSE = 0.07;
export const PORTRAIT_HEIGHT = 4;
/** Marks particles that keep drifting off the edge. Orbits use 1 to 3 and their negatives. */
export const DRIFTS = 9;

let picture: HTMLImageElement | null = null;

export async function loadPortrait(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  picture = image;
}

const bump = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) =>
  Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2));

/** Rough depth for a head-and-shoulders portrait; x and y run 0 to 1 from the top left. */
const relief = (x: number, y: number) =>
  Math.max(0.62 * bump(x, y, 0.49, 0.27, 0.19, 0.25), 0.34 * bump(x, y, 0.5, 0.95, 0.52, 0.5)) +
  0.13 * Math.exp(-(((x - 0.49) / 0.035) ** 2) - ((y - 0.31) / 0.05) ** 2);

/** The portrait with all detail smaller than about `1 / steps` of its width removed. */
function blurred(cols: number, rows: number, steps: number) {
  const tiny = document.createElement('canvas');
  tiny.width = steps;
  tiny.height = Math.round((steps * rows) / cols);
  const wide = document.createElement('canvas');
  wide.width = cols;
  wide.height = rows;
  const a = tiny.getContext('2d')!;
  const b = wide.getContext('2d')!;
  a.imageSmoothingQuality = 'high';
  a.drawImage(picture!, 0, 0, tiny.width, tiny.height);
  b.imageSmoothingQuality = 'high';
  b.drawImage(tiny, 0, 0, cols, rows);
  return b.getImageData(0, 0, cols, rows).data;
}

export function portraitCode(count: number) {
  const position = new Float32Array(count * 3);
  const accent = new Float32Array(count);
  const orbit = new Float32Array(count);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!picture || !ctx) return { position, accent: accent.fill(1), orbit, cell: 0.02 };

  const aspect = picture.naturalWidth / picture.naturalHeight;
  const read = (cols: number) => {
    const rows = Math.round(cols / aspect);
    canvas.width = cols;
    canvas.height = rows;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(picture!, 0, 0, cols, rows);
    const data = ctx.getImageData(0, 0, cols, rows).data;
    const cells: number[] = [];
    for (let i = 0; i < cols * rows; i++) if (data[i * 4 + 3] > 128) cells.push(i);
    return { cols, rows, data, cells };
  };
  // Coarse on purpose: it should read as code first and as a photograph never.
  const { cols, rows, data, cells } = read(count > 20000 ? 140 : 100);
  const soft = blurred(cols, rows, Math.round(cols / 7));
  const cell = PORTRAIT_HEIGHT / rows;

  // Shuffled, so neighbouring pixels arrive from different places.
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const edge = cells.filter((i) => {
    const x = i % cols;
    const beyond = Math.min(cols - 1, x + Math.ceil(cols * 0.05));
    return data[(i - x + beyond) * 4 + 3] < 128 || beyond === cols - 1;
  });

  for (let n = 0; n < count; n++) {
    const drifting = n >= cells.length && n < cells.length + count * LOOSE;
    // Spare particles wait inside the picture, unseen, for the next change of scene.
    const spare = !drifting && n >= cells.length;
    const i = drifting ? edge[Math.floor(Math.random() * edge.length)] : cells[n % cells.length];
    const x = ((i % cols) + 0.5) / cols;
    const y = (Math.floor(i / cols) + 0.5) / rows;
    // Undo the screen's highlight roll-off, and melt the lower edge into the page.
    // Characters are coarse, so thin dark features (glasses, eyes, brows) are deepened to stay
    // visible. Highlights are barely touched, which keeps the skin its own tone.
    const tone = data[i * 4] / 255;
    const local = Math.min(0.04, (tone - soft[i * 4] / 255) * 0.9);
    const grey = Math.min(0.86, Math.max(0.05, 0.03 + tone * 0.92 + local));
    const melt = Math.min(1, Math.max(0, (0.98 - y) / 0.46));
    const light = (-Math.log(1 - grey) / 1.97) * melt * melt * (3 - 2 * melt);
    position.set([(x - 0.5) * PORTRAIT_HEIGHT * aspect, (0.5 - y) * PORTRAIT_HEIGHT, relief(x, y)], n * 3);
    accent[n] = spare ? 1 : 1 - Math.max(0.002, light);
    orbit[n] = drifting ? DRIFTS : 0;
  }
  return { position, accent, orbit, cell };
}
