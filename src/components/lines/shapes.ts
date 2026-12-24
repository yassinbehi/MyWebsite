/**
 * Every picture on the page starts as a small greyscale drawing: brightness is
 * how thick the lines get there. Lines.tsx samples these and does the rest.
 */
export const SIZE = 520; // pixels per side of each drawing
export const UNIT = 240; // the coordinates the drawings below are written in
type Ctx = CanvasRenderingContext2D;
export type Draw = (c: Ctx, p: number) => void;

const tone = (v: number) => `rgb(${Math.round(v * 255)} ${Math.round(v * 255)} ${Math.round(v * 255)})`;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
/** Repeatable "random" so the shuffled claims look the same on every visit. */
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

const mixTone = (a: number, b: number, t: number) => a + (b - a) * t;

const poly = (c: Ctx, pts: number[][]) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
};

// Outline of the person in profile.webp, in the photo's 1536px coordinates.
const PERSON = [[800,62],[870,75],[930,120],[964,190],[962,260],[942,325],[954,352],[950,420],[930,450],[905,442],[890,492],[850,542],[850,600],[880,640],[1000,668],[1092,704],[1150,820],[1200,960],[1238,1092],[1242,1200],[1236,1320],[1190,1386],[1096,1382],[1098,1542],[385,1542],[396,1400],[430,1410],[368,1270],[345,1190],[308,1236],[297,1000],[297,900],[315,742],[400,670],[528,612],[640,570],[645,470],[640,400],[600,392],[583,320],[600,270],[630,262],[628,190],[660,120],[720,75]];

/**
 * Dark parts of the photo become thick lines; the background is masked away.
 * Each spot is compared with its surroundings first, so eyes, smile and shirt
 * folds stay visible instead of flattening into one tone.
 */
export function portrait(img: HTMLImageElement): Draw {
  const layer = () => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = SIZE;
    return { cv, c: cv.getContext('2d', { willReadFrequently: true })! };
  };
  const k = SIZE / 1536;
  const mask = layer(), photo = layer();
  mask.c.fillStyle = '#fff';
  poly(mask.c, PERSON.map(([x, y]) => [x * k, y * k]));
  mask.c.fill();
  photo.c.imageSmoothingQuality = 'high';
  photo.c.drawImage(img, 0, 0, SIZE, SIZE);
  const m = mask.c.getImageData(0, 0, SIZE, SIZE).data;
  const px = photo.c.getImageData(0, 0, SIZE, SIZE);
  const n = SIZE * SIZE, lum = new Float32Array(n), inside = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    lum[i] = (px.data[i * 4] * 0.3 + px.data[i * 4 + 1] * 0.59 + px.data[i * 4 + 2] * 0.11) / 255;
    inside[i] = m[i * 4 + 3] / 255;
  }
  // Average brightness nearby, counting only the person.
  const S = SIZE + 1, sumL = new Float64Array(S * S), sumM = new Float64Array(S * S);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x, o = (y + 1) * S + x + 1;
    sumL[o] = lum[i] * inside[i] + sumL[o - 1] + sumL[o - S] - sumL[o - S - 1];
    sumM[o] = inside[i] + sumM[o - 1] + sumM[o - S] - sumM[o - S - 1];
  }
  const near = (x: number, y: number, r: number) => {
    const x0 = Math.max(0, x - r), y0 = Math.max(0, y - r), x1 = Math.min(SIZE, x + r + 1), y1 = Math.min(SIZE, y + r + 1);
    const box = (t: Float64Array) => t[y1 * S + x1] - t[y0 * S + x1] - t[y1 * S + x0] + t[y0 * S + x0];
    return box(sumL) / Math.max(1e-3, box(sumM));
  };
  const wideR = Math.round(SIZE * 0.05), fineR = Math.round(SIZE * 0.014);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    let v = 0;
    if (inside[i] > 0) {
      const local = (near(x, y, wideR) - lum[i]) * 0.95 + (near(x, y, fineR) - lum[i]) * 1.3;
      const base = 0.93 * Math.pow(clamp((0.8 - lum[i]) / 0.68), 1.15);
      // Dark cloth has little contrast of its own, so its folds get extra help.
      v = clamp(base + local * (lum[i] < 0.25 ? 2.6 : 1.25)) * inside[i];
    }
    px.data[i * 4] = px.data[i * 4 + 1] = px.data[i * 4 + 2] = v * 255;
    px.data[i * 4 + 3] = 255;
  }
  photo.c.putImageData(px, 0, 0);
  return (out) => out.drawImage(photo.cv, 0, 0, UNIT, UNIT);
}

/** A pickup that swells with its price (p from 0 to 1). */
export const car: Draw = (c, p) => {
  const s = 0.6 + p * 0.62;
  c.translate(120, 172);
  c.scale(s, s * (1 + p * 0.12));
  c.translate(-120, -172);
  // body
  c.fillStyle = tone(0.7);
  c.beginPath();
  c.moveTo(16, 150); c.lineTo(16, 131);
  c.quadraticCurveTo(17, 119, 32, 116); c.lineTo(72, 110);
  c.quadraticCurveTo(86, 88, 97, 83); c.lineTo(140, 82);
  c.quadraticCurveTo(149, 84, 154, 107); c.lineTo(219, 107);
  c.quadraticCurveTo(224, 108, 224, 116); c.lineTo(224, 150);
  c.closePath(); c.fill();
  // lower sill, bumpers, bed rail
  c.fillStyle = tone(1);
  c.fillRect(12, 143, 212, 8); c.fillRect(218, 139, 10, 12); c.fillRect(154, 105, 71, 4);
  // light along the shoulder of the car
  c.fillStyle = tone(0.3); c.fillRect(34, 120, 186, 2.4);
  // windows, with a slanted reflection
  c.fillStyle = tone(0.05);
  poly(c, [[82, 109], [99, 88.5], [117, 88], [117, 109]]); c.fill();
  poly(c, [[122, 109], [122, 88], [138, 88], [145, 109]]); c.fill();
  c.fillStyle = tone(0.34);
  poly(c, [[96, 109], [110, 89], [115, 89], [101, 109]]); c.fill();
  poly(c, [[126, 109], [133, 89], [137, 89], [131, 109]]); c.fill();
  // door gaps, handles, mirror, lamps
  c.fillStyle = tone(0.03);
  for (const x of [80, 119, 153]) c.fillRect(x, 111, 1.5, 31);
  c.fillRect(17, 123, 13, 8); c.fillRect(219, 115, 5, 13);
  c.fillStyle = tone(1);
  c.fillRect(107, 125, 9, 2.6); c.fillRect(141, 125, 9, 2.6);
  c.beginPath(); c.roundRect(77, 101, 9, 8, 2); c.fill();
  for (const x of [54, 185]) {
    for (const [r, v] of [[25, 0], [20.5, 1], [12.5, 0.1]]) { c.fillStyle = tone(v); c.beginPath(); c.arc(x, 153, r, 0, 7); c.fill(); }
    c.strokeStyle = tone(0.85); c.lineWidth = 2.6;
    for (let a = 0; a < 5; a++) {
      const t = (a / 5) * Math.PI * 2 - Math.PI / 2;
      c.beginPath(); c.moveTo(x, 153); c.lineTo(x + Math.cos(t) * 12.5, 153 + Math.sin(t) * 12.5); c.stroke();
    }
    c.fillStyle = tone(1); c.beginPath(); c.arc(x, 153, 3.6, 0, 7); c.fill();
  }
};

/** Twenty claims, one per evaluation case, going from a mess to a sorted queue. */
export const claims: Draw = (c, p) => {
  const n = 20;
  const urgency = Array.from({ length: n }, (_, i) => rnd(i + 3));
  const order = urgency.map((u, i) => [u, i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i);
  // Least urgent first, so the urgent ones end up on top of the pile.
  for (const i of [...order].reverse()) {
    const rank = order.indexOf(i);
    const k = smooth((p - 0.08) * 1.9 - rank * 0.035);
    const heat = 1 - rank / (n - 1);
    // Each claim turns from a loose sheet of paper into a row of the queue.
    const w = 50 + 162 * k, h = 62 + (8.8 - 62) * k;
    const x0 = 46 + rnd(i + 50) * 148, y0 = 46 + rnd(i + 90) * 148;
    const x = x0 + (120 - x0) * k, y = y0 + (14 + rank * 11.1 - y0) * k;
    c.save();
    c.translate(x, y);
    c.rotate((rnd(i + 20) - 0.5) * 1.5 * (1 - k));
    c.fillStyle = tone(0); c.fillRect(-w / 2 - 1.4, -h / 2 - 1.4, w + 2.8, h + 2.8);
    c.fillStyle = tone(mixTone(0.2 + rnd(i + 7) * 0.16, 0.12 + heat * 0.34, k)); c.fillRect(-w / 2, -h / 2, w, h);
    c.fillStyle = tone(1);
    c.globalAlpha = 1 - k;
    c.fillRect(-w / 2 + 6, -h / 2 + 7, w * 0.5, 4.5);
    for (let l = 0; l < 4; l++) c.fillRect(-w / 2 + 6, -h / 2 + 19 + l * 8.5, w * (l === 3 ? 0.42 : 0.76), 2.6);
    c.globalAlpha = k;
    c.fillRect(-w / 2, -h / 2, 6 + heat * 78, h);
    c.globalAlpha = 1;
    c.restore();
  }
};

/** A pot, and leaves that open as p goes from 0 to 1. */
export const plant: Draw = (c, p) => {
  const stems = [[-78, 92, 40], [70, 84, 38], [-52, 128, 44], [50, 134, 46], [-4, 124, 46], [-94, 48, 32], [90, 42, 32], [22, 104, 36], [-26, 86, 34]];
  stems.forEach(([dx, h, len], i) => {
    const k = smooth(p * 1.8 - i * 0.085 + 0.12);
    if (k <= 0) return;
    const x = 120 + dx * k, y = 178 - h * k;
    c.strokeStyle = tone(0.7); c.lineWidth = 3;
    c.beginPath(); c.moveTo(120, 186); c.quadraticCurveTo(120 + dx * 0.15 * k, y + 14, x, y); c.stroke();
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(-h * 0.55 - 12, dx) + Math.PI / 2);
    c.scale(k, k);
    c.fillStyle = tone(0.66 + (i % 3) * 0.16);
    c.beginPath(); c.moveTo(0, 8);
    c.bezierCurveTo(-len * 0.62, -4, -len * 0.42, -len * 0.8, 0, -len);
    c.bezierCurveTo(len * 0.42, -len * 0.8, len * 0.62, -4, 0, 8);
    c.fill();
    c.strokeStyle = tone(0.04); c.lineWidth = 1.7;
    c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -len * 0.86);
    for (const v of [0.18, 0.4, 0.6]) for (const d of [-1, 1]) { c.moveTo(0, -len * v); c.lineTo(d * len * 0.25, -len * (v + 0.17)); }
    c.stroke();
    c.restore();
  });
  c.fillStyle = tone(0.95); c.fillRect(80, 180, 80, 12);
  c.fillStyle = tone(0.75); poly(c, [[86, 195], [154, 195], [145, 234], [95, 234]]); c.fill();
};

export const browser: Draw = (c) => {
  c.fillStyle = tone(0.9); c.beginPath(); c.roundRect(12, 34, 216, 172, 8); c.fill();
  c.fillStyle = tone(0.04); c.fillRect(18, 58, 204, 142);
  for (const x of [24, 36, 48]) { c.beginPath(); c.arc(x, 46, 3.6, 0, 7); c.fill(); }
  c.fillStyle = tone(0.95); c.fillRect(32, 74, 96, 13); c.fillRect(32, 92, 68, 13);
  c.fillStyle = tone(0.45); c.fillRect(32, 116, 80, 5); c.fillRect(32, 126, 62, 5);
  c.fillStyle = tone(0.8); c.fillRect(144, 74, 64, 62);
  c.fillStyle = tone(0.55); for (const x of [32, 94, 156]) c.fillRect(x, 150, 52, 38);
};

export const bubble: Draw = (c) => {
  c.fillStyle = tone(0.35); c.beginPath(); c.roundRect(74, 26, 152, 54, 14); c.fill();
  poly(c, [[196, 74], [214, 74], [212, 94]]); c.fill();
  c.fillStyle = tone(0.92); c.beginPath(); c.roundRect(14, 104, 178, 92, 16); c.fill();
  poly(c, [[30, 188], [58, 188], [32, 216]]); c.fill();
  c.fillStyle = tone(0.03);
  c.fillRect(92, 44, 112, 6); c.fillRect(92, 58, 74, 6);
  c.fillRect(34, 124, 134, 7); c.fillRect(34, 142, 112, 7); c.fillRect(34, 160, 126, 7); c.fillRect(34, 178, 58, 6);
};

export const chart: Draw = (c) => {
  [48, 78, 64, 112, 134, 176].forEach((h, i) => {
    c.fillStyle = tone(0.4 + i * 0.11);
    c.fillRect(20 + i * 34, 206 - h, 25, h);
  });
  c.fillStyle = tone(1); c.fillRect(12, 210, 216, 5);
};

/** Hello, in the languages Yassin works in. */
export const hello: Draw = (c, p) => {
  const words = ['مرحبا', 'Bonjour', 'Hello'];
  const at = p * (words.length - 1);
  words.forEach((w, i) => {
    const a = clamp(1.35 - Math.abs(at - i) * 2.2);
    if (!a) return;
    c.globalAlpha = Math.min(1, a);
    c.fillStyle = '#fff';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 80px Geist, "Segoe UI", Tahoma, sans-serif';
    const fit = Math.min(1.35, 226 / c.measureText(w).width);
    c.save(); c.translate(120, 120); c.scale(fit, fit); c.fillText(w, 0, 0); c.restore();
  });
  c.globalAlpha = 1;
};

export const blank: Draw = () => {};

/** One heartbeat, x from 0 to 1. Returns height, roughly -0.3 to 1. */
export const beat = (x: number) => {
  const g = (m: number, s: number, h: number) => h * Math.exp(-((x - m) ** 2) / (2 * s * s));
  return g(0.32, 0.028, 0.14) + g(0.445, 0.009, -0.18) + g(0.475, 0.012, 1) + g(0.51, 0.011, -0.32) + g(0.65, 0.035, 0.22);
};
