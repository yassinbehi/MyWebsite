'use client';

import { useEffect, useRef } from 'react';
import { SIZE, UNIT, beat, blank, browser, bubble, car, chart, claims, hello, plant, portrait, smooth, type Draw } from './shapes';

type Scene = {
  draw: Draw;
  color: number[];
  from: number; // scroll position where the picture is complete…
  to: number; // …and where it starts turning into the next one
  still?: boolean; // the drawing does not change with progress
  cover?: boolean; // fill the area from the bottom instead of floating in it
  pulse?: boolean; // heartbeat displacement
  end?: boolean; // collapse into the line under the email address
  tex: Float32Array;
  drawn: number;
};

const INK = [18, 32, 56], GREEN = [10, 116, 74], ORANGE = [205, 66, 24], LEAF = [30, 104, 58], RED = [186, 38, 62], BLUE = [38, 74, 206];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// AutoPrix's own listing and rule: beyond 20% either side of the estimate.
const ESTIMATE = 47500, LOW = 26000, HIGH = 69000;
const priceAt = (p: number) => Math.round((LOW + clamp((p - 0.08) / 0.84) * (HIGH - LOW)) / 100) * 100;
const verdictAt = (price: number) => {
  const gap = Math.round(((price - ESTIMATE) / ESTIMATE) * 1000) / 10;
  return { gap, word: gap < -20 ? 'Good deal' : gap > 20 ? 'Overpriced' : 'Fair price', color: gap < -20 ? GREEN : gap > 20 ? ORANGE : INK };
};

export default function Lines() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const small = document.createElement('canvas');
    small.width = small.height = SIZE;
    const sctx = small.getContext('2d', { willReadFrequently: true })!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const $ = (id: string) => document.getElementById(id)!;
    const sections = [...document.querySelectorAll<HTMLElement>('.ln section')];
    const inners = sections.map((s) => s.firstElementChild as HTMLElement);
    const price = document.querySelector<HTMLElement>('[data-price]')!;
    const word = document.querySelector<HTMLElement>('[data-word]')!;
    const gapText = document.querySelector<HTMLElement>('[data-gap]')!;
    const offers = [...document.querySelectorAll<HTMLElement>('[data-offer]')];
    const email = document.querySelector<HTMLElement>('[data-email]')!;

    const scene = (draw: Draw, color: number[], extra: Partial<Scene> = {}): Scene =>
      ({ draw, color, from: 0, to: 0, tex: new Float32Array(SIZE * SIZE), drawn: -1, ...extra });
    const face = scene(blank, INK, { still: true, cover: true });
    const price3 = scene(car, GREEN);
    const web = scene(browser, BLUE, { still: true }), ai = scene(bubble, BLUE, { still: true }), dash = scene(chart, BLUE, { still: true });
    const scenes = [face, price3, scene(claims, INK), scene(plant, LEAF), scene(blank, RED, { still: true, pulse: true }), web, ai, dash, scene(hello, INK), scene(blank, BLUE, { still: true, end: true })];

    let W = 0, H = 0, ratio = 1, wide = true, now = scrollY, frame = 0, last = 0;
    let bounds: { top: number; end: number }[] = [];
    let intro = calm || scrollY > 40 ? 1 : 0, ready = false;
    const mouse = { x: -999, y: -999, power: 0, want: 0 };

    const measure = () => {
      W = innerWidth; H = document.querySelector<HTMLElement>('.ln-ruler')!.offsetHeight;
      wide = W >= 860;
      ratio = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
      bounds = sections.map((s) => { const top = s.offsetTop; return { top, end: top + Math.max(0, s.offsetHeight - H) }; });
      const map: [Scene, string][] = [[scenes[0], 'cover'], [scenes[1], 'autoprix'], [scenes[2], 'claims'], [scenes[3], 'greenhaven'], [scenes[4], 'medical'], [scenes[8], 'about'], [scenes[9], 'contact']];
      for (const [s, id] of map) { const b = bounds[sections.indexOf($(id))]; s.from = b.top; s.to = b.end; }
      const b = bounds[sections.indexOf($('build'))], third = (b.end - b.top) / 3;
      [web, ai, dash].forEach((s, i) => { s.from = b.top + third * (i + (i ? 0.2 : 0)); s.to = b.top + third * (i + (i < 2 ? 0.8 : 1)); });
      wake();
    };

    const refresh = (s: Scene, p: number) => {
      const q = s.still ? 0 : Math.round(p * 400) / 400;
      if (s.drawn === q) return;
      s.drawn = q;
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.globalAlpha = 1;
      sctx.fillStyle = '#000';
      sctx.fillRect(0, 0, SIZE, SIZE);
      sctx.setTransform(SIZE / UNIT, 0, 0, SIZE / UNIT, 0, 0);
      s.draw(sctx, q);
      const d = sctx.getImageData(0, 0, SIZE, SIZE).data;
      for (let i = 0; i < s.tex.length; i++) s.tex[i] = d[i * 4] / 255;
    };

    const sample = (t: Float32Array, u: number, v: number) => {
      const x = u * SIZE - 0.5, y = v * SIZE - 0.5;
      if (x < 0 || y < 0 || x >= SIZE - 1 || y >= SIZE - 1) return 0;
      const i = x | 0, j = y | 0, fx = x - i, fy = y - j, o = j * SIZE + i;
      return (t[o] * (1 - fx) + t[o + 1] * fx) * (1 - fy) + (t[o + SIZE] * (1 - fx) + t[o + SIZE + 1] * fx) * fy;
    };

    const draw = () => {
      let a = 0;
      while (a < scenes.length - 1 && now >= scenes[a + 1].from) a++;
      const A = scenes[a], B = scenes[Math.min(a + 1, scenes.length - 1)];
      let m = A === B ? 0 : clamp((now - A.to) / Math.max(1, B.from - A.to));
      if (calm) m = Math.round(m);
      const pa = clamp((now - A.from) / Math.max(1, A.to - A.from));

      const cost = priceAt(price3 === A ? pa : a > 1 ? 1 : 0);
      const v = verdictAt(cost);
      price3.color = v.color;
      const label = cost.toLocaleString('en-US');
      if (price.textContent !== label) {
        price.textContent = label;
        word.textContent = v.word;
        word.style.color = `rgb(${v.color})`;
        gapText.textContent = v.gap === 0 ? 'exactly the estimate' : `${Math.abs(v.gap)}% ${v.gap < 0 ? 'under' : 'over'} the estimate`;
      }
      const carP = (cost - LOW) / (HIGH - LOW);
      refresh(A, A === price3 ? carP : pa);
      refresh(B, 0);

      // Text belongs to a pinned section; it clears out before the lines move on.
      inners.forEach((el, i) => {
        const b = bounds[i], reach = H * (wide ? 0.4 : 0.2);
        const o = now < b.top ? 1 - (b.top - now) / reach : now > b.end ? 1 - (now - b.end) / reach : 1;
        el.style.opacity = String(i === 0 && now < b.top ? 1 : clamp(o));
        el.style.pointerEvents = o > 0.5 ? '' : 'none';
      });
      const live = [web, ai, dash].indexOf(m > 0.5 ? B : A);
      offers.forEach((o, i) => o.classList.toggle('on', i === Math.max(0, live)));

      // Where the picture lives: right of the text, or above it on phones.
      const art = wide ? { x: W * 0.43, y: 0, w: W * 0.57, h: H } : { x: 0, y: 56, w: W, h: H * 0.43 - 56 };
      // Fine enough to read as a picture, coarse enough to still read as lines.
      const count = Math.round(art.h / (wide ? 4.7 : 2.3)), steps = Math.round(art.w / (wide ? 3.6 : 1.9));
      const gap = art.h / count;
      const box = (s: Scene) => {
        // Phones get a closer crop, head and shoulders, so the face stays readable.
        const size = s.cover ? (wide ? Math.max(art.w, art.h) : art.h * 1.95) : Math.min(art.w, art.h) * 0.86;
        return { x: art.x + (art.w - size) / 2, y: s.cover ? art.y + (wide ? art.h - size : 0) : art.y + (art.h - size) / 2, size };
      };
      const ba = box(A), bb = box(B);
      const endLine = email.getBoundingClientRect();
      const settle = A.end ? 1 : B.end ? smooth(m * 1.15 - 0.1) : 0;
      const ex = endLine.left, ey = Math.min(H * 1.2, B.end || A.end ? endLine.bottom + 6 : 0);

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const cm = smooth(m);
      const color = A.color.map((x, i) => Math.round(mix(x, B.color[i], cm)));
      // Two passes: the picture at full strength, the empty lines around it faint.
      let picture = new Path2D();
      const rest = new Path2D();
      ctx.fillStyle = `rgb(${color})`;
      const ys = new Float32Array(steps + 1), hs = new Float32Array(steps + 1), xs = new Float32Array(steps + 1);
      for (let i = 0; i < count; i++) {
        const y0 = art.y + (i + 0.5) * gap, row = i / count;
        // The heartbeat is a bundle of lines near the middle, moving as one.
        const bundle = Math.exp(-(((row - 0.6) / 0.05) ** 4));
        const tone0 = A.pulse ? bundle * 0.7 : 0, tone1 = B.pulse ? bundle * 0.7 : 0;
        for (let j = 0; j <= steps; j++) {
          const u = j / steps, x = art.x + u * art.w;
          // The change sweeps across the lines instead of cross-fading.
          const k = smooth(m * 1.9 - (u * 0.5 + (Math.sin(i * 2.4) * 0.5 + 0.5) * 0.4));
          let t = 0;
          if (k < 1) t += (tone0 + sample(A.tex, (x - ba.x) / ba.size, (y0 - ba.y) / ba.size)) * (1 - k);
          if (k > 0) t += (tone1 + sample(B.tex, (x - bb.x) / bb.size, (y0 - bb.y) / bb.size)) * k;
          const birth = intro >= 1 ? 1 : smooth(intro * 2 - u * 0.55 - Math.abs(row - 0.4) * 0.7);
          t *= birth;
          let y = y0;
          const flow = Math.sin(Math.PI * k) + (1 - birth) * 0.7;
          if (flow > 0.002) y += Math.sin(u * 7 + i * 0.11 + m * 5) * gap * 3.4 * flow;
          const beatAmount = (A.pulse ? 1 - k : 0) + (B.pulse ? k : 0);
          if (beatAmount > 0) {
            const travel = A.pulse ? pa : 0;
            y -= beat((((u * 1.35 - travel * 1.6 + 1.9) % 1) + 1) % 1) * art.h * 0.38 * bundle * beatAmount;
          }
          if (mouse.power > 0.01) {
            const dx = x - mouse.x, dy = y0 - mouse.y, r = 120;
            const f = Math.exp(-(dx * dx + dy * dy) / (2 * r * r * 0.35)) * mouse.power;
            y += (dy >= 0 ? 1 : -1) * f * 26 * Math.min(1, Math.abs(dy) / 14);
          }
          const edge = wide ? smooth(u / 0.05) : 1;
          let h = t * gap * 0.5 * mix(edge, 1, settle);
          let px = x;
          if (settle > 0) {
            px = mix(x, ex + u * (W - ex), settle);
            y = mix(y, ey, settle);
            h = Math.max(h, 1.6 * settle);
          }
          xs[j] = px; ys[j] = y; hs[j] = h;
        }
        rest.moveTo(xs[0], ys[0]);
        for (let j = 2; j < steps; j += 2) if (ys[j] !== ys[j - 2] || ys[j] !== ys[Math.min(steps, j + 2)]) rest.lineTo(xs[j], ys[j]);
        rest.lineTo(xs[steps], ys[steps]);
        // Points in the middle of an even stretch add work but no detail.
        const plain = (q: number) => ys[q] === ys[q - 1] && ys[q] === ys[q + 1] && Math.abs(hs[q] - hs[q - 1]) < 0.02 && Math.abs(hs[q] - hs[q + 1]) < 0.02;
        // Only the thick stretches of a line are filled in.
        for (let j = 0; j <= steps; j++) {
          if (hs[j] < 0.12) continue;
          const start = j;
          while (j < steps && hs[j + 1] >= 0.12) j++;
          const a0 = Math.max(0, start - 1), b0 = Math.min(steps, j + 1);
          picture.moveTo(xs[a0], ys[a0]);
          for (let q = start; q <= j; q++) if (q === start || q === j || !plain(q)) picture.lineTo(xs[q], ys[q] - hs[q]);
          picture.lineTo(xs[b0], ys[b0]);
          for (let q = j; q >= start; q--) if (q === start || q === j || !plain(q)) picture.lineTo(xs[q], ys[q] + hs[q]);
          picture.closePath();
        }
        // Small batches draw much faster than one enormous shape.
        if (i % 6 === 5 || i === count - 1) { ctx.fill(picture); picture = new Path2D(); }
      }
      const faint = ctx.createLinearGradient(art.x, 0, art.x + art.w * 0.2, 0);
      faint.addColorStop(0, `rgb(${color.join(" ")} / ${wide ? 0 : 0.2})`);
      faint.addColorStop(1, `rgb(${color.join(" ")} / 0.2)`);
      ctx.strokeStyle = faint;
      ctx.lineWidth = 0.7;
      ctx.stroke(rest);
    };

    const tick = (t: number) => {
      const dt = Math.min(50, t - (last || t - 16)); last = t;
      const ease = 1 - Math.pow(0.85, dt / 16.67);
      const target = scrollY;
      now = calm || Math.abs(target - now) < 0.4 ? target : now + (target - now) * ease;
      mouse.power += (mouse.want - mouse.power) * ease * 0.6;
      if (Math.abs(mouse.want - mouse.power) < 0.01) mouse.power = mouse.want;
      if (ready && intro < 1) intro = Math.min(1, intro + dt / 2000);
      draw();
      const busy = now !== target || (ready && intro < 1) || mouse.power !== mouse.want;
      frame = busy ? requestAnimationFrame(tick) : 0;
      if (!frame) last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    const onMove = (e: PointerEvent) => {
      if (calm || e.pointerType !== 'mouse') return;
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.want = 1; wake();
    };
    const onLeave = () => { mouse.want = 0; wake(); };
    // Keyboard users: bring the focused link's section to its resting place.
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      const i = sections.findIndex((s) => s.contains(el));
      if (i >= 0 && el.matches(':focus-visible') && (scrollY < bounds[i].top - 2 || scrollY > bounds[i].end + 2)) requestAnimationFrame(() => scrollTo({ top: bounds[i].top + 1, behavior: 'instant' }));
    };

    const img = new Image();
    img.onload = () => { face.draw = portrait(img); face.drawn = -1; ready = true; wake(); };
    img.onerror = () => { ready = true; wake(); };
    img.src = '/profile.webp';
    document.fonts.ready.then(() => { scenes[8].drawn = -1; measure(); });

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.querySelector('.ln')!);
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', measure);
    addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.addEventListener('focusin', onFocus);
    return () => {
      cancelAnimationFrame(frame); ro.disconnect();
      removeEventListener('scroll', wake); removeEventListener('resize', measure); removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('focusin', onFocus);
    };
  }, []);

  return <canvas ref={ref} className="ln-canvas" role="img" aria-label="A field of lines that redraws itself as you scroll: a portrait, a pickup truck, a sorted queue, a plant, a heartbeat, and greetings in Arabic, French and English." />;
}
