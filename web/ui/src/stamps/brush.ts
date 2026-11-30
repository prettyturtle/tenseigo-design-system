/**
 * 손도장 붓 도구 — 확장 도장의 path 를 만든다. 결과는 100×100 좌표의 절대 M/L/Q/C path 문자열뿐이라
 * iOS(Path) · Android(PathParser) 가 같은 문자열을 그대로 읽는다. 잉크 질감(흔들림·겹획·마른 붓 점)도 전부 path 안에 있다 — filter 없음.
 * 흔들림은 도장 id 로 씨앗을 정한 의사 난수라 매번 같은 모양이 나온다.
 */
import type { StampDefinition, StampStroke } from '../learning/Stamp.tsx';

export interface Seg {
  c: 'M' | 'L' | 'Q' | 'C';
  p: number[];
}

export function parsePath(d: string): Seg[] {
  const out: Seg[] = [];
  for (const m of d.matchAll(/([MLQC])([^MLQC]*)/g)) {
    out.push({ c: m[1] as Seg['c'], p: (m[2] ?? '').trim().split(/[\s,]+/).filter(Boolean).map(Number) });
  }
  return out;
}

const fmt = (v: number) => {
  const r = Math.round(Math.min(100, Math.max(0, v)) * 10) / 10;
  return String(r);
};

export function formatPath(segs: Seg[]): string {
  return segs.map((s) => `${s.c}${s.p.map(fmt).join(' ')}`).join(' ');
}

export { rng } from '../lib/random.ts';

export interface Box {
  x: number;
  y: number;
  size: number;
  /** 상자 가운데를 축으로 돌린다 (deg) */
  rot?: number;
}

type Pt = [number, number];

function mapSegs(segs: Seg[], f: (x: number, y: number) => Pt): Seg[] {
  return segs.map((s) => {
    const p: number[] = [];
    for (let i = 0; i < s.p.length; i += 2) p.push(...f(s.p[i]!, s.p[i + 1]!));
    return { c: s.c, p };
  });
}

/**
 * 손 떨림 — 곧은 선(L)은 가운데가 살짝 휜 Q 로, 곡선은 조절점을 조금 흔든다. 끝점은 거의 그대로 둬 획이 만나는 자리를 지킨다.
 * amount 는 100 상자 기준 (글자 크기에 비례해 줄어든다).
 */
export function wobble(d: string, r: () => number, amount = 1.6): string {
  const j = (k: number) => (r() - 0.5) * 2 * k;
  const segs = parsePath(d);
  const out: Seg[] = [];
  let px = 0;
  let py = 0;
  for (const s of segs) {
    const p = s.p;
    if (s.c === 'M') {
      [px, py] = [p[0]! + j(amount * 0.2), p[1]! + j(amount * 0.2)];
      out.push({ c: 'M', p: [px, py] });
    } else if (s.c === 'L') {
      const [x, y] = [p[0]! + j(amount * 0.25), p[1]! + j(amount * 0.25)];
      const len = Math.hypot(x - px, y - py) || 1;
      const bend = j(amount) * Math.min(1, len / 40);
      out.push({ c: 'Q', p: [(px + x) / 2 + (-(y - py) / len) * bend, (py + y) / 2 + ((x - px) / len) * bend, x, y] });
      [px, py] = [x, y];
    } else {
      const q = p.map((v, i) => (i < p.length - 2 ? v + j(amount * 0.9) : v + j(amount * 0.25)));
      out.push({ c: s.c, p: q });
      [px, py] = [q[q.length - 2]!, q[q.length - 1]!];
    }
  }
  return formatPath(out);
}

/** 100×100 글자 좌표를 목표 상자로 옮긴다 (rot 이 있으면 상자 가운데를 축으로 돌림) */
export function place(d: string, box: Box): string {
  const k = box.size / 100;
  const a = ((box.rot ?? 0) * Math.PI) / 180;
  const [cos, sin] = [Math.cos(a), Math.sin(a)];
  return formatPath(
    mapSegs(parsePath(d), (x, y) => {
      const [u, v] = [(x - 50) * k, (y - 50) * k];
      return [box.x + box.size / 2 + u * cos - v * sin, box.y + box.size / 2 + u * sin + v * cos];
    }),
  );
}

/** path 대략 길이 (조절점 꺾은선) — 긋는 시간 계산용 */
export function roughLength(d: string): number {
  let len = 0;
  let prev: Pt | undefined;
  for (const s of parsePath(d))
    for (let i = 0; i < s.p.length; i += 2) {
      const pt: Pt = [s.p[i]!, s.p[i + 1]!];
      if (prev && s.c !== 'M') len += Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
      prev = pt;
    }
  return len;
}

/** 점들을 지나는 매끈한 곡선 (Catmull-Rom → C) */
function smooth(pts: Pt[]): string {
  const segs: Seg[] = [{ c: 'M', p: [...pts[0]!] }];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[i + 2] ?? p2;
    segs.push({ c: 'C', p: [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]] });
  }
  return formatPath(segs);
}

export interface RingOptions {
  /** 시작 각 (deg, 0 = 오른쪽, -90 = 위) */
  from?: number;
  /** 도는 각. 360 을 조금 넘기면 끝이 시작을 지나친다 (손으로 닫은 원) */
  sweep?: number;
  /** 반지름 흔들림 */
  wobble?: number;
  /** 가로·세로 비 (1 = 원) */
  aspect?: number;
}

/** 손으로 그은 원 — 반지름이 천천히 출렁이고, 끝이 시작을 살짝 지나친다 */
export function ring(cx: number, cy: number, r: number, rand: () => number, o: RingOptions = {}): string {
  const from = ((o.from ?? -100) * Math.PI) / 180;
  const sweep = ((o.sweep ?? 372) * Math.PI) / 180;
  const w = o.wobble ?? 1.1;
  const ph = [rand() * 6.28, rand() * 6.28];
  const n = Math.max(8, Math.round((o.sweep ?? 372) / 15));
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = from + sweep * t;
    // 두 겹 사인 출렁임 + 끝으로 갈수록 살짝 안으로 (붓이 빠지며 닫힘)
    const rr = r + w * Math.sin(a * 2 + ph[0]!) * 0.7 + w * Math.sin(a * 3 + ph[1]!) * 0.5 - (t > 0.92 ? (t - 0.92) * 14 : 0);
    pts.push([cx + rr * Math.cos(a) * (o.aspect ?? 1), cy + rr * Math.sin(a)]);
  }
  return smooth(pts);
}

/** 꽃 모양 테두리 — 꽃잎(볼록한 호) bumps 장 */
export function scallop(cx: number, cy: number, r: number, bumps: number, depth: number, rand: () => number): string {
  const segs: Seg[] = [];
  const at = (a: number, rr: number): Pt => [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  const start = -Math.PI / 2 + rand() * 0.2;
  for (let k = 0; k <= bumps; k++) {
    const a0 = start + (k * 2 * Math.PI) / bumps;
    const p = at(a0, r - depth + (rand() - 0.5) * 0.8);
    if (k === 0) {
      segs.push({ c: 'M', p });
      continue;
    }
    const am = a0 - Math.PI / bumps;
    segs.push({ c: 'Q', p: [...at(am + (rand() - 0.5) * 0.06, r + depth * 0.9 + (rand() - 0.5) * 1.2), ...p] });
  }
  return formatPath(segs);
}

/** 손으로 그은 둥근 네모 — 한 획으로 돌고, 끝이 첫 변을 조금 덮는다 */
export function squareFrame(x0: number, y0: number, x1: number, y1: number, corner: number, rand: () => number): string {
  const j = (k = 0.9) => (rand() - 0.5) * 2 * k;
  const c = corner;
  const d = [
    `M${x0 + c + 2} ${y0 + j()}`,
    `L${x1 - c} ${y0 + j()}`,
    `Q${x1 + j(0.4)} ${y0 + j(0.4)} ${x1 + j()} ${y0 + c}`,
    `L${x1 + j()} ${y1 - c}`,
    `Q${x1 + j(0.4)} ${y1 + j(0.4)} ${x1 - c} ${y1 + j()}`,
    `L${x0 + c} ${y1 + j()}`,
    `Q${x0 + j(0.4)} ${y1 + j(0.4)} ${x0 + j()} ${y1 - c}`,
    `L${x0 + j()} ${y0 + c}`,
    `Q${x0 + j(0.4)} ${y0 + j(0.4)} ${x0 + c} ${y0 + j()}`,
    `L${x0 + c + 10} ${y0 + j(0.6)}`,
  ].join(' ');
  return wobble(d, rand, 1.2);
}

/** 마른 붓 자국 — 테두리 옆의 아주 작은 잉크 점 (길이 0 에 가까운 둥근 끝 = 점) */
export function speck(x: number, y: number): string {
  return `M${fmt(x)} ${fmt(y)} L${fmt(x + 0.2)} ${fmt(y + 0.1)}`;
}

// ───── 글자 쓰기 ─────

export type Glyph = string[];

export interface WriteOptions {
  /** 글자 칸 한 변 (100 기준) */
  size: number;
  /** 획 굵기. 기본은 칸 크기에 비례 */
  width?: number;
  /** 글자마다 기울기·위치 흔들림 정도 (0 이면 반듯) */
  jitter?: number;
}

export interface Placed {
  glyph: Glyph;
  x: number;
  y: number;
}

/** 글자들을 칸에 놓고 한 글자씩 손으로 쓴 획으로 바꾼다 */
export function write(items: Placed[], rand: () => number, o: WriteOptions): StampStroke[] {
  const jit = o.jitter ?? 1;
  const base = o.width ?? 0.9 + o.size * 0.072;
  const strokes: StampStroke[] = [];
  for (const it of items) {
    const box: Box = {
      x: it.x - o.size / 2 + (rand() - 0.5) * 1.4 * jit,
      y: it.y - o.size / 2 + (rand() - 0.5) * 1.4 * jit,
      size: o.size * (1 + (rand() - 0.5) * 0.06 * jit),
      rot: (rand() - 0.5) * 7 * jit,
    };
    for (const d of it.glyph) strokes.push({ d: place(wobble(d, rand, 2.2 * jit), box), width: +(base * (0.92 + rand() * 0.16)).toFixed(2) });
  }
  return strokes;
}

/** 세로쓰기 — 오른쪽 줄부터 왼쪽으로. 각 줄은 cy 를 중심으로 위아래 가운데 */
export function columns(cols: Glyph[][], cx: number, cy: number, size: number, gap = 0, colGap = 2): Placed[] {
  const out: Placed[] = [];
  cols.forEach((col, i) => {
    const x = cx + ((cols.length - 1) / 2 - i) * (size + colGap);
    const h = col.length * size + (col.length - 1) * gap;
    col.forEach((glyph, j) => out.push({ glyph, x, y: cy - h / 2 + size / 2 + j * (size + gap) }));
  });
  return out;
}

// ───── 시간 ─────

export interface TimingOptions {
  /** 첫 획 시작 (ms) */
  start?: number;
  /** 다음 획이 앞 획의 이 비율쯤에서 시작 (붓을 떼기 전에 다음 획을 준비하는 손) */
  overlap?: number;
  /** 길이 1 당 ms */
  perUnit?: number;
  min?: number;
  max?: number;
}

/** 획 길이로 긋는 시간을 정하고 차례로 이어 붙인다. 마지막 획이 끝나는 시각을 돌려준다 */
export function sequence(strokes: StampStroke[], o: TimingOptions = {}): number {
  let t = o.start ?? 0;
  let end = t;
  for (const s of strokes) {
    const dur = Math.round(Math.min(o.max ?? 420, Math.max(o.min ?? 70, roughLength(s.d) * (o.perUnit ?? 4.2))));
    s.duration = dur;
    s.delay = Math.round(t);
    end = Math.max(end, t + dur);
    t += dur * (1 - (o.overlap ?? 0.3));
  }
  return end;
}

/** 전체 시간이 budget 을 넘으면 비율로 줄인다 */
export function fitTime(strokes: StampStroke[], budget: number): StampStroke[] {
  const total = Math.max(...strokes.map((s) => (s.delay ?? 0) + (s.duration ?? 560)));
  if (total <= budget) return strokes;
  const k = budget / total;
  return strokes.map((s) => ({ ...s, delay: Math.round((s.delay ?? 0) * k), duration: Math.round((s.duration ?? 560) * k) }));
}

/** 다 찍히기까지 걸리는 시간 (ms) */
export function stampDuration(s: StampDefinition): number {
  return Math.max(...s.strokes.map((k) => (k.delay ?? 0) + (k.duration ?? 560)));
}

/**
 * 세 플랫폼 공용 SVG 원본 — 획마다 path 하나, 획 순서·시간은 data-* 로 함께 싣는다.
 * iOS·Android 자산 생성기는 이 문자열에서 path 와 순서를 읽는다.
 */
export function stampToSvg(s: StampDefinition, color = 'currentColor'): string {
  const paths = s.strokes
    .map(
      (k, i) =>
        `  <path d="${k.d}" stroke-width="${k.width ?? 7}" data-order="${i}" data-duration="${k.duration ?? 560}" data-delay="${k.delay ?? 0}" />`,
    )
    .join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${s.viewBox ?? '0 0 100 100'}" data-id="${s.id}" data-tilt="${s.tilt ?? 0}" fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round">\n${paths}\n</svg>`;
}
