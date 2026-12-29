// "Signal Currents": seeded flow-field particles (see docs/art/signal-currents.md).
// Plain canvas 2D, no dependencies. Same seed always grows the same currents.

export type Palette = { bg: string; base: string; accent: string };

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// 2D gradient noise (Perlin style) on a seeded permutation table.
function makeNoise(rand: () => number) {
  const perm = new Uint8Array(512);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const grad = (h: number, x: number, y: number) => {
    switch (h & 7) {
      case 0: return x + y;
      case 1: return -x + y;
      case 2: return x - y;
      case 3: return -x - y;
      case 4: return x;
      case 5: return -x;
      case 6: return y;
      default: return -y;
    }
  };
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x: number, y: number) => {
    const xi = Math.floor(x) & 255;
    const yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = fade(xf);
    const v = fade(yf);
    const aa = perm[perm[xi] + yi];
    const ab = perm[perm[xi] + yi + 1];
    const ba = perm[perm[xi + 1] + yi];
    const bb = perm[perm[xi + 1] + yi + 1];
    const x1 = grad(aa, xf, yf) + u * (grad(ba, xf - 1, yf) - grad(aa, xf, yf));
    const x2 = grad(ab, xf, yf - 1) + u * (grad(bb, xf - 1, yf - 1) - grad(ab, xf, yf - 1));
    return (x1 + v * (x2 - x1)) * 0.7; // roughly -1..1
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const BINS = 8;

export type SimOptions = {
  width: number;
  height: number;
  seed: number;
  palette: Palette;
  /** particles per 10,000 px² of canvas */
  density?: number;
  /** field scale: smaller = broader currents */
  scale?: number;
  speed?: number;
  /** fraction of the trail kept each frame (0..1); 1 = never fade */
  decay?: number;
  alpha?: number;
  lineWidth?: number;
};

type Particle = { x: number; y: number; px: number; py: number; life: number; age: number };

export function createSim(opts: SimOptions) {
  const {
    width: w,
    height: h,
    seed,
    palette,
    density = 0.9,
    scale = 0.0021,
    speed = 1.1,
    decay = 0.93,
    alpha = 0.32,
    lineWidth = 1,
  } = opts;
  const rand = mulberry32(seed);
  const n1 = makeNoise(rand);
  const n2 = makeNoise(rand);
  const n3 = makeNoise(rand);
  const swirl = rand() * Math.PI * 2;
  const count = Math.max(60, Math.min(2600, Math.round(((w * h) / 10000) * density)));
  const base = hexToRgb(palette.base);
  const accent = hexToRgb(palette.accent);
  const bg = hexToRgb(palette.bg);
  const colors = Array.from({ length: BINS }, (_, i) => {
    const t = Math.pow(i / (BINS - 1), 1.4);
    const c = base.map((b, k) => Math.round(b + (accent[k] - b) * t));
    return `rgba(${c[0]},${c[1]},${c[2]},${alpha * (0.55 + 0.45 * t)})`;
  });
  const fadeFill = `rgba(${bg[0]},${bg[1]},${bg[2]},${1 - decay})`;
  const bins: number[][] = Array.from({ length: BINS }, () => []);

  const spawn = (p: Particle) => {
    p.x = p.px = rand() * w;
    p.y = p.py = rand() * h;
    p.age = 0;
    // lifespans skew long so currents read as continuous threads
    p.life = 60 + Math.floor(Math.pow(rand(), 0.6) * 220);
  };
  const particles: Particle[] = Array.from({ length: count }, () => {
    const p = { x: 0, y: 0, px: 0, py: 0, life: 0, age: 0 };
    spawn(p);
    p.age = Math.floor(rand() * p.life);
    return p;
  });

  let t = 0;
  let mx = -1e9;
  let my = -1e9;

  function angle(x: number, y: number) {
    // domain warp: a third octave bends the first two
    const wx = x + 90 * n3(x * scale * 0.5, y * scale * 0.5 + t * 0.15);
    const wy = y + 90 * n3(x * scale * 0.5 + 31.7, y * scale * 0.5 - t * 0.15);
    const a = n1(wx * scale, wy * scale + t * 0.25) * 0.72 + n2(wx * scale * 2.3, wy * scale * 2.3 - t * 0.4) * 0.28;
    return a * Math.PI * 2.4 + swirl;
  }

  function step(ctx: CanvasRenderingContext2D, fade = true) {
    t += 0.004;
    if (fade && decay < 1) {
      ctx.fillStyle = fadeFill;
      ctx.fillRect(0, 0, w, h);
    }
    for (const b of bins) b.length = 0;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      let a = angle(p.x, p.y);
      // the observer perturbs the system: the cursor curls the nearby field
      const dx = p.x - mx;
      const dy = p.y - my;
      const d2 = dx * dx + dy * dy;
      if (d2 < 22000) a += (1 - d2 / 22000) * 1.6;
      const jitter = (rand() - 0.5) * 0.25;
      const vx = Math.cos(a + jitter) * speed;
      const vy = Math.sin(a + jitter) * speed;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy;
      p.age++;
      if (p.age > p.life || p.x < -5 || p.x > w + 5 || p.y < -5 || p.y > h + 5) {
        spawn(p);
        continue;
      }
      // colour carries velocity: how sharply the field turns under the particle
      const turn = Math.abs(angle(p.x + vx * 6, p.y + vy * 6) - a);
      const s = Math.min(1, turn * 4.5);
      bins[Math.min(BINS - 1, Math.floor(s * BINS))].push(i);
    }
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    for (let b = 0; b < BINS; b++) {
      const list = bins[b];
      if (!list.length) continue;
      ctx.strokeStyle = colors[b];
      ctx.beginPath();
      for (const i of list) {
        const p = particles[i];
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
  }

  function setPointer(x: number, y: number) {
    mx = x;
    my = y;
  }

  return { step, setPointer, palette };
}

// Curated palettes for project thumbnails (bg, base, accent).
export const cardPalettes: Palette[] = [
  { bg: "#0b1020", base: "#3b4bd8", accent: "#7dd3fc" },
  { bg: "#140b1f", base: "#7c3aed", accent: "#f0abfc" },
  { bg: "#071a17", base: "#0f766e", accent: "#6ee7b7" },
  { bg: "#1a0d08", base: "#c2410c", accent: "#fcd34d" },
  { bg: "#0d1117", base: "#475569", accent: "#e2e8f0" },
  { bg: "#1a0a12", base: "#be185d", accent: "#fda4af" },
  { bg: "#06141f", base: "#0369a1", accent: "#a5f3fc" },
];

export const heroPalettes: Record<"light" | "dark", Palette> = {
  light: { bg: "#ffffff", base: "#a5b4fc", accent: "#7c3aed" },
  dark: { bg: "#000000", base: "#6366f1", accent: "#22d3ee" },
};
