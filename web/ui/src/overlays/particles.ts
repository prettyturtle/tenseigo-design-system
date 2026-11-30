'use client';
import type { Season } from '@tenseigo/design-tokens';

/*
 * 축하 때 한 번 흩날리는 계절 조각 (봄 꽃잎 · 여름 반딧불 · 가을 단풍 · 겨울 눈). 반복하지 않는다.
 * 같은 조각을 배경 장식으로 계속 내리는 fallParticles 는 SeasonParticles 가 쓴다.
 * 색은 지금 모드의 강조색 토큰을 읽는다. iOS 는 Canvas/TimelineView, Android 는 Canvas + withFrameNanos 로 같은 규칙을 옮긴다.
 */

export interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  flip: number;
  size: number;
  alpha: number;
  tone: number;
  phase: number;
  life: number;
  ttl: number;
}

type Colors = { a: string; s: string; soft: string; text: string };
type Ctx = CanvasRenderingContext2D;

/** 캔버스를 화면 픽셀 밀도에 맞추고 그리기 문맥을 돌려준다 */
function fitCanvas(canvas: HTMLCanvasElement): { ctx: Ctx; w: number; h: number } | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  // offset* 는 열리는 중의 확대(transform)에 영향받지 않는다
  const w = canvas.offsetWidth;
  const h = canvas.offsetHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, w * dpr);
  canvas.height = Math.max(1, h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

/** 지금 모드의 강조색 토큰 */
function readColors(canvas: HTMLCanvasElement): { col: Colors; dark: boolean } {
  const cs = getComputedStyle(canvas);
  const v = (name: string) => cs.getPropertyValue(name).trim();
  return {
    dark: document.documentElement.dataset.theme === 'dark',
    col: { a: v('--color-accent'), s: v('--color-accent-strong'), soft: v('--color-accent-soft'), text: v('--color-text') },
  };
}

/** 계절마다 조각 크기 — 눈 · 반딧불은 작은 점, 단풍은 크게 */
function bitSize(season: Season, rand: () => number): number {
  return season === 'winter' ? 1.4 + rand() * 2.4 : season === 'summer' ? 1.6 + rand() * 1.6 : season === 'autumn' ? 8 + rand() * 6 : 4.5 + rand() * 3.5;
}

/** 조각 하나를 그린다. 수명(ttl)이 끝없는 조각은 흐려지지 않는다 */
function drawBit(ctx: Ctx, season: Season, col: Colors, dark: boolean, p: Bit, t: number) {
  const fade = Math.max(0, 1 - p.life / p.ttl);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.globalAlpha = p.alpha * fade;
  const s = p.size;
  if (season === 'spring') {
    ctx.rotate(p.rot);
    ctx.scale(Math.cos(p.flip) * 0.8 + 0.2, 1);
    ctx.fillStyle = p.tone > 0.8 ? col.soft : p.tone > 0.4 ? col.a : col.s;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(-s * 1.1, s * 0.2, -s * 0.75, -s * 0.9, -s * 0.2, -s * 0.95);
    ctx.lineTo(0, -s * 0.68);
    ctx.lineTo(s * 0.2, -s * 0.95);
    ctx.bezierCurveTo(s * 0.75, -s * 0.9, s * 1.1, s * 0.2, 0, s);
    ctx.fill();
  } else if (season === 'autumn') {
    ctx.rotate(p.rot);
    ctx.scale(Math.cos(p.flip) * 0.7 + 0.3, 1);
    ctx.fillStyle = p.tone > 0.5 ? col.s : col.a;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const ang = -Math.PI / 2 + (k * Math.PI) / 5;
      const rr = k % 2 ? s * 0.48 : s * (k === 0 ? 1.05 : 0.9);
      if (k === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
    }
    ctx.closePath();
    ctx.fill();
  } else if (season === 'summer') {
    const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.6 + p.phase)) ** 2;
    const glow = 10 + s * 3;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, glow);
    g.addColorStop(0, col.a);
    g.addColorStop(1, 'transparent');
    ctx.globalAlpha = fade * pulse * 0.35;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, glow, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = fade * pulse;
    ctx.fillStyle = dark ? col.a : col.s;
    ctx.beginPath();
    ctx.arc(0, 0, s, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = dark ? col.text : col.a;
    ctx.beginPath();
    ctx.arc(0, 0, s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** canvas 가운데 위쪽에서 조각을 터뜨리고, 다 사라지면 스스로 멈춘다. 돌려준 함수로 중간에 멈출 수 있다. */
export function burstParticles(canvas: HTMLCanvasElement, { season, count = 20 }: { season: Season; count?: number }): () => void {
  const fit = fitCanvas(canvas);
  if (!fit) return () => {};
  const { ctx, w, h } = fit;
  const { col, dark } = readColors(canvas);

  const cx = w / 2;
  const cy = h * 0.42;
  const bits: Bit[] = Array.from({ length: count }, () => {
    const a = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 120;
    return {
      x: cx,
      y: cy,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 60,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() * 2 - 1) * 1.6,
      flip: Math.random() * Math.PI * 2,
      size: bitSize(season, Math.random),
      alpha: 0.6 + Math.random() * 0.35,
      tone: Math.random(),
      phase: Math.random() * Math.PI * 2,
      life: 0,
      ttl: 2.6 + Math.random(),
    };
  });

  let raf = 0;
  let last = performance.now();
  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, w, h);
    for (let i = bits.length - 1; i >= 0; i--) {
      const p = bits[i]!;
      p.life += dt;
      if (p.life > p.ttl) {
        bits.splice(i, 1);
        continue;
      }
      p.vx *= 1 - 1.6 * dt;
      p.vy = p.vy * (1 - 1.6 * dt) + 40 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.flip += 2 * dt;
      drawBit(ctx, season, col, dark, p, now / 1000);
    }
    if (bits.length) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    ctx.clearRect(0, 0, w, h);
  };
}

/* ── 계속 내리는 조각 (SeasonParticles) — 위 burst 와 같은 그림 · 색, 위에서 아래로 끝없이 ── */

export type ParticleDensity = 'sparse' | 'normal' | 'dense';

/** 10만 px² 마다 조각 수 — 칸이 커져도 빽빽함이 같다. 아무리 커도 이만큼까지 */
const PER_AREA: Record<ParticleDensity, number> = { sparse: 3, normal: 6, dense: 12 };
const MAX_BITS = 80;

export function particleCount(w: number, h: number, density: ParticleDensity = 'normal'): number {
  if (w <= 0 || h <= 0) return 0;
  return Math.min(MAX_BITS, Math.max(1, Math.round(((w * h) / 100_000) * PER_AREA[density])));
}

/** 계절마다 떨어지는 빠르기(초당 px)와 좌우로 흔들리는 폭 — 반딧불은 떨어지지 않고 떠다닌다 */
const FALL: Record<Season, { vy: [number, number]; sway: number }> = {
  spring: { vy: [24, 44], sway: 18 },
  summer: { vy: [-6, 6], sway: 14 },
  autumn: { vy: [30, 55], sway: 24 },
  winter: { vy: [14, 30], sway: 8 },
};

/** 새 조각. top 이면 칸 바로 위에서, 아니면 칸 어디에서나 (처음부터 고르게 흩어져 있게) */
export function spawnFalling(season: Season, w: number, h: number, rand: () => number, top: boolean): Bit {
  const [lo, hi] = FALL[season].vy;
  const size = bitSize(season, rand);
  return {
    x: rand() * w,
    y: top ? -size * 2 : rand() * h,
    vx: 0,
    vy: lo + rand() * (hi - lo),
    rot: rand() * Math.PI * 2,
    vr: (rand() * 2 - 1) * 1.2,
    flip: rand() * Math.PI * 2,
    size,
    alpha: 0.5 + rand() * 0.4,
    tone: rand(),
    phase: rand() * Math.PI * 2,
    life: 0,
    ttl: Infinity,
  };
}

/** 한 걸음 — 흔들리며 내려가고, 칸 아래로 빠지면 위에서 다시 (반딧불은 위아래 어느 쪽이든 넘어가면 반대쪽에서) */
export function stepFalling(p: Bit, dt: number, t: number, season: Season, w: number, h: number, rand: () => number): Bit {
  p.vx = Math.sin(t * 0.9 + p.phase) * FALL[season].sway;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.rot += p.vr * dt;
  p.flip += 2 * dt;
  const out = p.size * 2;
  if (p.y > h + out) return spawnFalling(season, w, h, rand, true);
  if (p.y < -out * 2 && p.vy < 0) return { ...spawnFalling(season, w, h, rand, false), y: h + out };
  if (p.x < -out) p.x += w + out * 2;
  else if (p.x > w + out) p.x -= w + out * 2;
  return p;
}

/** canvas 가득 계절 조각을 계속 내린다. 돌려준 함수로 멈춘다 */
export function fallParticles(canvas: HTMLCanvasElement, { season, density = 'normal' }: { season: Season; density?: ParticleDensity }): () => void {
  const fit = fitCanvas(canvas);
  if (!fit) return () => {};
  const { ctx, w, h } = fit;
  const { col, dark } = readColors(canvas);
  let bits = Array.from({ length: particleCount(w, h, density) }, () => spawnFalling(season, w, h, Math.random, false));

  let raf = 0;
  let last = performance.now();
  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    ctx.clearRect(0, 0, w, h);
    bits = bits.map((p) => stepFalling(p, dt, t, season, w, h, Math.random));
    for (const p of bits) drawBit(ctx, season, col, dark, p, t);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    ctx.clearRect(0, 0, w, h);
  };
}
