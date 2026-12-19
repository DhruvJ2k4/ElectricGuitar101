import type { BackgroundKind } from "../../_theme/worlds";
import { mulberry32 } from "../../_lib/music";

export interface Renderer {
  resize(w: number, h: number): void;
  frame(ctx: CanvasRenderingContext2D, dt: number, t: number): void;
  /** Max frames per second this renderer needs (halftone is fine at 30). */
  fps?: number;
}

type Mode = "full" | "mini";

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function sprite(size: number, draw: (c: CanvasRenderingContext2D, s: number) => void): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  draw(g, size);
  return c;
}

function glowSprite(color: string, size = 128, hardness = 0) {
  return sprite(size, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, color);
    r.addColorStop(Math.max(0.01, hardness), color);
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, s, s);
  });
}

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Billowy smoke puff built from overlapping soft blobs. */
function smokeSprite(tint: string, size = 256) {
  return sprite(size, (g, s) => {
    const rng = mulberry32(7);
    for (let i = 0; i < 14; i++) {
      const x = s * (0.3 + rng() * 0.4);
      const y = s * (0.3 + rng() * 0.4);
      const r = s * (0.12 + rng() * 0.22);
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, hexA(tint, 0.18));
      grd.addColorStop(1, hexA(tint, 0));
      g.fillStyle = grd;
      g.fillRect(0, 0, s, s);
    }
  });
}

/* ------------------------------------------------------------------ */
/* Bombay Fuzz: monsoon rain + neon                                     */
/* ------------------------------------------------------------------ */
function rainNeon(mode: Mode): Renderer {
  let W = 0;
  let H = 0;
  type Drop = { x: number; y: number; l: number; v: number; layer: number };
  let drops: Drop[] = [];
  type Ripple = { x: number; y: number; r: number; a: number };
  const ripples: Ripple[] = [];
  const glowM = glowSprite("rgba(255,176,0,0.9)");
  const glowR = glowSprite("rgba(255,59,48,0.9)");
  const glowC = glowSprite("rgba(54,226,216,0.8)");
  let sign: HTMLCanvasElement | null = null;
  const lights: { x: number; y: number; s: number; spr: HTMLCanvasElement; ph: number; flick: number }[] = [];
  let flickerT = 0;
  let flickerOn = 1;

  const buildSign = (size: number) =>
    sprite(size, (g, s) => {
      const tube = (color: string, w: number, path: () => void) => {
        g.save();
        g.strokeStyle = color;
        g.lineCap = "round";
        g.lineJoin = "round";
        g.shadowColor = color;
        for (const [blur, lw, a] of [
          [s * 0.08, w * 2.6, 0.35],
          [s * 0.03, w * 1.6, 0.6],
          [0, w, 1],
        ] as const) {
          g.shadowBlur = blur;
          g.lineWidth = lw;
          g.globalAlpha = a;
          g.beginPath();
          path();
          g.stroke();
        }
        g.restore();
      };
      const c = s / 2;
      // Neon guitar pick outline.
      tube("#FFB000", s * 0.022, () => {
        g.moveTo(c, s * 0.86);
        g.bezierCurveTo(s * 0.62, s * 0.7, s * 0.86, s * 0.42, s * 0.84, s * 0.26);
        g.bezierCurveTo(s * 0.82, s * 0.12, s * 0.62, s * 0.12, c, s * 0.12);
        g.bezierCurveTo(s * 0.38, s * 0.12, s * 0.18, s * 0.12, s * 0.16, s * 0.26);
        g.bezierCurveTo(s * 0.14, s * 0.42, s * 0.38, s * 0.7, c, s * 0.86);
      });
      // Lightning through it, in signal red.
      tube("#FF3B30", s * 0.02, () => {
        g.moveTo(s * 0.56, s * 0.22);
        g.lineTo(s * 0.42, s * 0.46);
        g.lineTo(s * 0.54, s * 0.46);
        g.lineTo(s * 0.44, s * 0.7);
      });
    });

  return {
    resize(w, h) {
      W = w;
      H = h;
      const count = Math.round((w * h) / (mode === "mini" ? 2600 : 5200));
      drops = Array.from({ length: Math.min(count, 420) }, () => {
        const layer = Math.random() < 0.5 ? 0 : Math.random() < 0.7 ? 1 : 2;
        return { x: rand(-0.1, 1.1) * w, y: rand(0, 1) * h, l: [8, 16, 28][layer] * rand(0.7, 1.3), v: [380, 640, 980][layer] * rand(0.85, 1.15), layer };
      });
      const unit = Math.min(w, h);
      sign = buildSign(Math.round(Math.min(340, unit * (mode === "mini" ? 0.55 : 0.4))));
      lights.length = 0;
      const rng = mulberry32(42);
      const sprs = [glowM, glowR, glowC, glowM, glowC, glowR, glowM];
      for (let i = 0; i < (mode === "mini" ? 5 : 8); i++) {
        lights.push({ x: rng() * w, y: h * (0.15 + rng() * 0.55), s: unit * (0.25 + rng() * 0.45), spr: sprs[i % sprs.length], ph: rng() * 6, flick: rng() });
      }
    },
    frame(ctx, dt, t) {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#03191E");
      bg.addColorStop(0.65, "#04161A");
      bg.addColorStop(1, "#020C0F");
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      flickerT -= dt;
      if (flickerT <= 0) {
        flickerOn = flickerOn === 1 ? (Math.random() < 0.5 ? 0.25 : 0.6) : 1;
        flickerT = flickerOn === 1 ? rand(1.5, 5) : rand(0.04, 0.16);
      }

      ctx.globalCompositeOperation = "lighter";
      for (const L of lights) {
        const a = 0.22 + 0.08 * Math.sin(t * 0.7 + L.ph);
        ctx.globalAlpha = a * (L.flick > 0.75 ? flickerOn : 1);
        ctx.drawImage(L.spr, L.x - L.s / 2, L.y - L.s / 2, L.s, L.s);
        // wet-street reflection, stretched down
        ctx.globalAlpha = a * 0.35;
        ctx.drawImage(L.spr, L.x - L.s * 0.18, H * 0.78, L.s * 0.36, H * 0.3);
      }
      if (sign) {
        const s = sign.width;
        const x = W - s * (mode === "mini" ? 0.85 : 1.08);
        const y = mode === "mini" ? H * 0.08 : W > 900 ? H * 0.4 : H * 0.03;
        ctx.globalAlpha = 0.85 * flickerOn;
        ctx.drawImage(sign, x, y, s, s);
        ctx.globalAlpha = 0.18 * flickerOn;
        ctx.save();
        ctx.translate(x, H * 0.82 + s * 0.4);
        ctx.scale(1, -0.45);
        ctx.drawImage(sign, 0, -s * 0.2, s, s);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      // rain, three depth layers, slight wind slant
      const slant = 0.16;
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        for (const d of drops) {
          if (d.layer !== layer) continue;
          d.y += d.v * dt;
          d.x += d.v * dt * slant;
          if (d.y > H) {
            if (layer === 2 && Math.random() < 0.5 && ripples.length < 40)
              ripples.push({ x: d.x, y: H * rand(0.86, 0.99), r: 1, a: 0.5 });
            d.y = -d.l - Math.random() * 40;
            d.x = rand(-0.15, 1) * W;
          }
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.l * slant, d.y - d.l);
        }
        ctx.strokeStyle = ["rgba(140,230,225,0.16)", "rgba(160,240,235,0.26)", "rgba(200,250,245,0.38)"][layer];
        ctx.lineWidth = [0.7, 1, 1.4][layer];
        ctx.stroke();
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.r += 30 * dt;
        r.a -= 0.9 * dt;
        if (r.a <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(160,240,235,${r.a * 0.5})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.r, r.r * 0.25, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
  };
}

/* ------------------------------------------------------------------ */
/* Arena: spotlight beams through haze + crowd                          */
/* ------------------------------------------------------------------ */
function spotlights(mode: Mode): Renderer {
  let W = 0;
  let H = 0;
  let crowd: HTMLCanvasElement | null = null;
  const haze = smokeSprite("#FFE2C0");
  const flare = glowSprite("rgba(255,230,200,1)", 128, 0.05);
  const beams = [
    { ox: 0.12, base: 0.35, amp: 0.32, sp: 0.23, ph: 0, color: [255, 214, 170] },
    { ox: 0.38, base: 0.05, amp: 0.38, sp: 0.17, ph: 2.1, color: [255, 122, 26] },
    { ox: 0.64, base: -0.08, amp: 0.36, sp: 0.21, ph: 4.0, color: [255, 236, 214] },
    { ox: 0.88, base: -0.32, amp: 0.3, sp: 0.19, ph: 1.2, color: [255, 122, 26] },
  ];
  type Mote = { x: number; y: number; vx: number; vy: number; s: number };
  let motes: Mote[] = [];
  const puffs: { x: number; y: number; s: number; v: number }[] = [];

  return {
    resize(w, h) {
      W = w;
      H = h;
      motes = Array.from({ length: mode === "mini" ? 40 : 140 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: rand(-6, 6),
        vy: rand(-8, 2),
        s: rand(0.6, 1.8),
      }));
      puffs.length = 0;
      for (let i = 0; i < 6; i++) puffs.push({ x: Math.random() * w, y: h * rand(0.3, 0.9), s: Math.max(w, h) * rand(0.5, 0.9), v: rand(4, 12) });
      // crowd silhouette
      crowd = document.createElement("canvas");
      const ch = Math.round(Math.min(h * 0.22, 190));
      crowd.width = Math.max(1, Math.round(w));
      crowd.height = Math.max(1, ch);
      const g = crowd.getContext("2d")!;
      const rng = mulberry32(9);
      g.fillStyle = "#050506";
      let x = -10;
      while (x < w + 20) {
        const head = (mode === "mini" ? 7 : 11) * (0.8 + rng() * 0.5);
        const y = ch * (0.38 + rng() * 0.25);
        g.beginPath();
        g.arc(x, y, head, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.ellipse(x, y + head * 2.6, head * 2.1, head * 1.9, 0, 0, Math.PI * 2);
        g.fill();
        g.fillRect(x - head * 2.1, y + head * 2.6, head * 4.2, ch);
        if (rng() < 0.22) {
          // raised arm
          g.lineWidth = head * 0.7;
          g.strokeStyle = "#050506";
          g.lineCap = "round";
          g.beginPath();
          const side = rng() < 0.5 ? -1 : 1;
          g.moveTo(x + side * head * 1.4, y + head * 1.8);
          g.lineTo(x + side * head * (1.8 + rng()), y - head * (2.5 + rng() * 2));
          g.stroke();
        }
        x += head * (2.2 + rng() * 1.6);
      }
    },
    frame(ctx, dt, t) {
      ctx.globalCompositeOperation = "source-over";
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#09090B");
      bg.addColorStop(1, "#130C08");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = "lighter";
      // haze
      for (const p of puffs) {
        p.x += p.v * dt;
        if (p.x - p.s / 2 > W) p.x = -p.s / 2;
        ctx.globalAlpha = 0.22;
        ctx.drawImage(haze, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      }
      // beams
      const len = Math.hypot(W, H) * 1.1;
      const angles: number[] = [];
      for (const b of beams) {
        const ang = Math.PI / 2 + b.base + b.amp * Math.sin(t * b.sp + b.ph);
        angles.push(ang);
        const ox = b.ox * W;
        const oy = -10;
        const spread = 0.085;
        const g = ctx.createLinearGradient(ox, oy, ox + Math.cos(ang) * len * 0.8, oy + Math.sin(ang) * len * 0.8);
        const [r, gg, bb] = b.color;
        g.addColorStop(0, `rgba(${r},${gg},${bb},0.42)`);
        g.addColorStop(0.5, `rgba(${r},${gg},${bb},0.12)`);
        g.addColorStop(1, `rgba(${r},${gg},${bb},0)`);
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(ox - 6, oy);
        ctx.lineTo(ox + Math.cos(ang - spread) * len, oy + Math.sin(ang - spread) * len);
        ctx.lineTo(ox + Math.cos(ang + spread) * len, oy + Math.sin(ang + spread) * len);
        ctx.lineTo(ox + 6, oy);
        ctx.closePath();
        ctx.fill();
        // hot core
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(ox - 2, oy);
        ctx.lineTo(ox + Math.cos(ang - spread * 0.3) * len * 0.6, oy + Math.sin(ang - spread * 0.3) * len * 0.6);
        ctx.lineTo(ox + Math.cos(ang + spread * 0.3) * len * 0.6, oy + Math.sin(ang + spread * 0.3) * len * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 0.9;
        const fs = mode === "mini" ? 50 : 110;
        ctx.drawImage(flare, ox - fs / 2, oy - fs / 2, fs, fs);
      }
      // dust motes, brighter inside a beam
      for (const m of motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -5) m.y = H + 5;
        if (m.x < -5) m.x = W + 5;
        if (m.x > W + 5) m.x = -5;
        let lit = 0.08;
        beams.forEach((b, i) => {
          const a = Math.atan2(m.y + 10, m.x - b.ox * W);
          if (Math.abs(a - angles[i]) < 0.085) lit = 0.75;
        });
        ctx.globalAlpha = lit;
        ctx.fillStyle = "#FFE9D2";
        ctx.fillRect(m.x, m.y, m.s, m.s);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      if (crowd) ctx.drawImage(crowd, 0, H - crowd.height);
    },
  };
}

/* ------------------------------------------------------------------ */
/* Iron: smoke + rising embers                                          */
/* ------------------------------------------------------------------ */
function smokeEmbers(mode: Mode): Renderer {
  let W = 0;
  let H = 0;
  const smoke = smokeSprite("#9AA1AA");
  const glow = glowSprite("rgba(224,32,46,0.9)", 256);
  const emberGlow = glowSprite("rgba(255,140,40,0.9)", 32);
  type Puff = { x: number; y: number; s: number; vx: number; vy: number; rot: number; vr: number; a: number };
  let puffs: Puff[] = [];
  type Ember = { x: number; y: number; px: number; py: number; vy: number; age: number; life: number; ph: number; s: number };
  let embers: Ember[] = [];
  const spawn = (): Ember => ({
    x: Math.random() * W,
    y: H + rand(0, 40),
    px: 0,
    py: 0,
    vy: rand(40, 120),
    age: 0,
    life: rand(2.5, 6),
    ph: rand(0, 6),
    s: rand(1.2, 3.4),
  });

  return {
    resize(w, h) {
      W = w;
      H = h;
      puffs = Array.from({ length: mode === "mini" ? 7 : 14 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        s: Math.max(w, h) * rand(0.35, 0.7),
        vx: rand(-10, 10),
        vy: rand(-14, -4),
        rot: rand(0, 6),
        vr: rand(-0.05, 0.05),
        a: rand(0.25, 0.5),
      }));
      embers = Array.from({ length: mode === "mini" ? 40 : 170 }, () => {
        const e = spawn();
        e.y = Math.random() * h;
        e.age = Math.random() * e.life;
        return e;
      });
    },
    frame(ctx, dt, t) {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#060607";
      ctx.fillRect(0, 0, W, H);
      // furnace glow from below
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.42 + 0.08 * Math.sin(t * 1.3);
      ctx.drawImage(glow, -W * 0.2, H * 0.45, W * 1.4, H * 1.0);
      // smoke
      ctx.globalCompositeOperation = "source-over";
      for (const p of puffs) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.y < -p.s / 2) {
          p.y = H + p.s / 2;
          p.x = Math.random() * W;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.a;
        ctx.drawImage(smoke, -p.s / 2, -p.s / 2, p.s, p.s);
        ctx.restore();
      }
      // embers
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.px = e.x;
        e.py = e.y;
        e.age += dt;
        e.y -= e.vy * dt;
        e.x += Math.sin(t * 2 + e.ph) * 22 * dt + 8 * dt;
        if (e.age > e.life || e.y < -10) {
          embers[i] = spawn();
          continue;
        }
        const k = e.age / e.life;
        const flick = 0.6 + 0.4 * Math.sin(t * 18 + e.ph * 7);
        const a = (1 - k) * flick;
        const r = 255;
        const g = Math.round(200 * (1 - k) + 40);
        const b = Math.round(60 * (1 - k));
        ctx.strokeStyle = `rgba(${r},${g},${b},${a})`;
        ctx.lineWidth = e.s;
        ctx.beginPath();
        ctx.moveTo(e.px, e.py + 6);
        ctx.lineTo(e.x, e.y);
        ctx.stroke();
        ctx.globalAlpha = a * 0.5;
        const hs = e.s * 7;
        ctx.drawImage(emberGlow, e.x - hs / 2, e.y - hs / 2, hs, hs);
        ctx.globalAlpha = 1;
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    },
  };
}

/* ------------------------------------------------------------------ */
/* Juke Joint: slow smoke + warm bokeh                                  */
/* ------------------------------------------------------------------ */
function smokeBokeh(mode: Mode): Renderer {
  let W = 0;
  let H = 0;
  const smoke = smokeSprite("#F3E6CC");
  const disc = (c: string) =>
    sprite(128, (g, s) => {
      const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      r.addColorStop(0, hexA(c, 0.55));
      r.addColorStop(0.78, hexA(c, 0.7));
      r.addColorStop(0.9, hexA(c, 0.9));
      r.addColorStop(1, hexA(c, 0));
      g.fillStyle = r;
      g.fillRect(0, 0, s, s);
    });
  const discs = [disc("#E8A33D"), disc("#F3E6CC"), disc("#C9702A"), disc("#E8A33D")];
  type B = { x: number; y: number; s: number; vx: number; vy: number; ph: number; spr: HTMLCanvasElement; a: number };
  let bokeh: B[] = [];
  let wisps: { x: number; y: number; s: number; vy: number; ph: number }[] = [];

  return {
    resize(w, h) {
      W = w;
      H = h;
      const u = Math.min(w, h);
      bokeh = Array.from({ length: mode === "mini" ? 12 : 30 }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h * 0.85,
        s: u * rand(0.05, 0.2),
        vx: rand(-4, 4),
        vy: rand(-3, 3),
        ph: rand(0, 6),
        spr: discs[i % discs.length],
        a: rand(0.12, 0.38),
      }));
      wisps = Array.from({ length: mode === "mini" ? 4 : 8 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        s: Math.max(w, h) * rand(0.4, 0.8),
        vy: rand(-8, -3),
        ph: rand(0, 6),
      }));
    },
    frame(ctx, dt, t) {
      ctx.globalCompositeOperation = "source-over";
      const bg = ctx.createRadialGradient(W * 0.3, H * 0.2, 0, W * 0.5, H * 0.5, Math.max(W, H));
      bg.addColorStop(0, "#13204A");
      bg.addColorStop(0.6, "#0A1230");
      bg.addColorStop(1, "#060A1E");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = "lighter";
      for (const b of bokeh) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x < -b.s) b.x = W + b.s;
        if (b.x > W + b.s) b.x = -b.s;
        if (b.y < -b.s) b.y = H + b.s;
        if (b.y > H + b.s) b.y = -b.s;
        ctx.globalAlpha = b.a * (0.75 + 0.25 * Math.sin(t * 0.6 + b.ph));
        ctx.drawImage(b.spr, b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
      }
      ctx.globalCompositeOperation = "source-over";
      for (const w of wisps) {
        w.y += w.vy * dt;
        if (w.y < -w.s / 2) w.y = H + w.s / 2;
        ctx.save();
        ctx.translate(w.x + Math.sin(t * 0.15 + w.ph) * 40, w.y);
        ctx.rotate(Math.sin(t * 0.05 + w.ph) * 0.6);
        ctx.globalAlpha = 0.16;
        ctx.drawImage(smoke, -w.s / 2, -w.s / 2, w.s, w.s * 0.7);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* ------------------------------------------------------------------ */
/* Fuzz Zine: drifting riso halftone + glitch slices                   */
/* ------------------------------------------------------------------ */
function halftoneGlitch(mode: Mode): Renderer {
  let W = 0;
  let H = 0;
  let glitchIn = 1.5;
  let glitchFor = 0;
  let slices: { y: number; h: number; dx: number }[] = [];
  const cell = mode === "mini" ? 9 : 13;

  const field = (x: number, y: number, t: number, ph: number) => {
    const a = Math.sin(x * 0.006 + t * 0.35 + ph) + Math.sin(y * 0.008 - t * 0.27 + ph * 2);
    const b = Math.sin((x + y) * 0.004 + t * 0.21);
    return (a + b) / 3; // -1..1
  };

  return {
    fps: 30,
    resize(w, h) {
      W = w;
      H = h;
    },
    frame(ctx, dt, t) {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#0D0D0D";
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      const layers = [
        { color: mode === "mini" ? "rgba(198,255,0,0.55)" : "rgba(198,255,0,0.42)", ph: 0, ox: 0, oy: 0 },
        { color: mode === "mini" ? "rgba(255,79,163,0.55)" : "rgba(255,79,163,0.45)", ph: 1.7, ox: cell * 0.35, oy: cell * 0.22 },
      ];
      for (const L of layers) {
        ctx.fillStyle = L.color;
        ctx.beginPath();
        for (let y = cell / 2; y < H + cell; y += cell) {
          for (let x = cell / 2; x < W + cell; x += cell) {
            const v = field(x, y, t, L.ph);
            const r = (v - 0.05) * cell * 0.62;
            if (r <= 0.4) continue;
            const px = x + L.ox;
            const py = y + L.oy;
            ctx.moveTo(px + r, py);
            ctx.arc(px, py, r, 0, Math.PI * 2);
          }
        }
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";

      glitchIn -= dt;
      if (glitchIn <= 0 && glitchFor <= 0) {
        glitchFor = rand(0.12, 0.32);
        slices = Array.from({ length: Math.floor(rand(2, 5)) }, () => ({ y: rand(0, H), h: rand(6, H * 0.08), dx: rand(-40, 40) }));
      }
      if (glitchFor > 0) {
        glitchFor -= dt;
        const c = ctx.canvas;
        const sx = c.width / W;
        for (const s of slices) {
          ctx.drawImage(c, 0, s.y * sx, c.width, s.h * sx, s.dx, s.y, W, s.h);
          ctx.fillStyle = Math.random() < 0.5 ? "rgba(198,255,0,0.12)" : "rgba(255,79,163,0.14)";
          ctx.fillRect(0, s.y, W, s.h * 0.3);
        }
        if (glitchFor <= 0) glitchIn = rand(2, 5);
      }
    },
  };
}

export function createRenderer(kind: BackgroundKind, mode: Mode): Renderer {
  switch (kind) {
    case "rain-neon":
      return rainNeon(mode);
    case "spotlights":
      return spotlights(mode);
    case "smoke-embers":
      return smokeEmbers(mode);
    case "smoke-bokeh":
      return smokeBokeh(mode);
    case "halftone-glitch":
      return halftoneGlitch(mode);
  }
}
