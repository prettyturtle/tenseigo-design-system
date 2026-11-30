/**
 * 확장 도장 정의 — 학교 도장 · 한자 인 · 라디오 체조 · 계절 · 명소(스탬프 랠리).
 * 모듈을 불러올 때 한 번 계산해 고정된 path 문자열이 된다 (씨앗 = 도장 id). 부품 파일(SchoolStamp.tsx …)이 가족별로 다시 내보낸다.
 */
import type { StampDefinition, StampStroke, StampTone } from '../learning/Stamp.tsx';
import { clampRatio } from '../lib/number.ts';
import { columns, fitTime, formatPath, parsePath, place, ring, rng, scallop, sequence, speck, squareFrame, wobble, write, type Glyph } from './brush.ts';
import { glyphs } from './glyphs.ts';

/** 다 찍히기까지의 상한 — 학교 도장처럼 획이 많아도 손이 빠르게 쓴 느낌으로 */
const BUDGET = 2200;

interface Parts {
  frame: StampStroke[];
  /** 글자·그림 — 테두리가 거의 닫힐 즈음부터 긋는다 */
  body: StampStroke[];
  /** 테두리 시간 비율로 body 시작을 당긴다 */
  bodyAt?: number;
  bodyTiming?: Parameters<typeof sequence>[1];
}

function stamp(id: string, label: string, tone: StampTone, tilt: number, p: Parts): StampDefinition {
  const frameEnd = sequence(p.frame, { perUnit: 2, min: 120, max: 520, overlap: 0.35 });
  sequence(p.body, { start: Math.round(frameEnd * (p.bodyAt ?? 0.72)), ...p.bodyTiming });
  return { id, label, tone, tilt, strokes: fitTime([...p.frame, ...p.body], BUDGET) };
}

/** 손으로 찍은 원 테두리 — 굵은 원 + 안쪽 마른 붓 겹획 + 잉크 점 */
function sealRing(r: () => number, radius: number, width: number, o: { inner?: number; specks?: number } = {}): StampStroke[] {
  const from = -110 + r() * 40;
  const out: StampStroke[] = [{ d: ring(50, 50, radius, r, { from }), width }];
  // 붓이 마르며 생긴 얇은 겹획 — 원의 1/3 쯤
  const k = from + 140 + r() * 80;
  out.push({ d: ring(50, 50, radius - width * 0.55, r, { from: k, sweep: 70 + r() * 50, wobble: 0.5 }), width: +(width * 0.3).toFixed(2) });
  if (o.inner) out.push({ d: ring(50, 50, o.inner, r, { from: from + 30, sweep: 366, wobble: 0.7 }), width: 1.4 });
  for (let i = 0; i < (o.specks ?? 2); i++) {
    const a = r() * Math.PI * 2;
    const rr = radius + width * 0.9 + r() * 1.6;
    out.push({ d: speck(50 + rr * Math.cos(a), 50 + rr * Math.sin(a)), width: +(0.8 + r() * 0.9).toFixed(2), duration: 60 });
  }
  return out;
}

function flowerFrame(r: () => number, radius: number, bumps: number, depth: number, width: number, inner?: number): StampStroke[] {
  const out: StampStroke[] = [{ d: wobble(scallop(50, 50, radius, bumps, depth, r), r, 0.6), width }];
  if (inner) out.push({ d: ring(50, 50, inner, r, { from: -95, sweep: 364, wobble: 0.6 }), width: 1.3 });
  out.push({ d: speck(50 + (radius + 2) * Math.cos(0.7), 50 + (radius + 2) * Math.sin(0.7)), width: 1.1, duration: 60 });
  return out;
}

const col = (text: string): Glyph[] => glyphs(text);

/** 그림(100 상자)을 테두리 안 상자로 옮기며 손 떨림을 더한다 */
function art(paths: string[], r: () => number, box: { x: number; y: number; size: number }, width: number, shake = 1.4): StampStroke[] {
  return paths.map((d) => ({ d: place(wobble(d, r, shake), box), width: +(width * (0.92 + r() * 0.16)).toFixed(2) }));
}

/** 중심 (cx,cy) 기준 path 를 돌려 놓는다 (꽃잎·불꽃 줄기 반복용) */
function turn(d: string, deg: number, cx = 50, cy = 50): string {
  const a = (deg * Math.PI) / 180;
  return formatPath(
    parsePath(d).map((s) => {
      const p: number[] = [];
      for (let i = 0; i < s.p.length; i += 2) {
        const [x, y] = [s.p[i]!, s.p[i + 1]!];
        p.push(cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a));
      }
      return { c: s.c, p };
    }),
  );
}

// ───── 학교 도장 (꽃 · 동그라미 테두리 + 세로쓰기) ─────

function school(id: string, label: string, tone: StampTone, tilt: number, frame: StampStroke[], cols: string[], size: number, colGap: number, r: () => number): StampDefinition {
  const body = write(columns(cols.map(col), 50, 50, size, 0, colGap), r, { size, jitter: 1 });
  return stamp(id, label, tone, tilt, { frame, body, bodyAt: 0.6, bodyTiming: { perUnit: 3.4, min: 60, max: 200, overlap: 0.3 } });
}

const yokudekimashita = (() => {
  const r = rng('yokudekimashita');
  return school('yokudekimashita', 'よくできました · 잘했어요', 'correct', -7, flowerFrame(r, 46, 12, 3.6, 3.2), ['よく', 'でき', 'ました'], 16.5, 3, r);
})();

const taihenYokudekimashita = (() => {
  const r = rng('taihen-yokudekimashita');
  return school('taihen-yokudekimashita', 'たいへんよくできました · 아주 잘했어요', 'correct', 5, flowerFrame(r, 47.5, 14, 3, 3, 41), ['たいへん', 'よくでき', 'ました'], 14, 2.2, r);
})();

const ganbarimashita = (() => {
  const r = rng('ganbarimashita');
  return school('ganbarimashita', 'がんばりました · 애썼어요', 'correct', -4, sealRing(r, 45, 3.6, { inner: 39.5 }), ['がんばり', 'ました'], 15, 4, r);
})();

const mousukoshi = (() => {
  const r = rng('mousukoshi');
  return school('mousukoshi', 'もうすこし · 조금만 더', 'wrong', 6, sealRing(r, 44, 3.2, { specks: 1 }), ['もう', 'すこし'], 18, 4, r);
})();

export const schoolStampSet = { yokudekimashita, taihenYokudekimashita, ganbarimashita, mousukoshi };

// ───── 한자 인 (원 · 네모) ─────

function kanjiSeal(id: string, label: string, tilt: number, shape: 'round' | 'square' | 'flower', ch: string, size: number, width: number, tone: StampTone = 'correct'): StampDefinition {
  const r = rng(id);
  const frame =
    shape === 'round'
      ? sealRing(r, 43.5, 4.2)
      : shape === 'flower'
        ? flowerFrame(r, 46.5, 10, 3.6, 3.4, 39)
        : [{ d: squareFrame(9, 9, 91, 91, 9, r), width: 4.2 }, { d: speck(94.5, 30 + r() * 30), width: 1.2, duration: 60 }];
  const body = write([{ glyph: glyphs(ch)[0]!, x: 50, y: 50 }], r, { size, width, jitter: 0.7 });
  return stamp(id, label, tone, tilt, { frame, body, bodyTiming: { perUnit: 2.6, min: 80, max: 260, overlap: 0.25 } });
}

const sumi = kanjiSeal('sumi', '済 · 완료', -6, 'round', '済', 60, 4.3);
const ken = kanjiSeal('ken', '検 · 검사필', 4, 'square', '検', 66, 4.1);
const hatsu = kanjiSeal('hatsu', '初 · 처음', -5, 'round', '初', 58, 5);
const iwai = kanjiSeal('iwai', '祝 · 축하', 3, 'square', '祝', 64, 4.6);
const shu = kanjiSeal('shu', '秀 · 아주 잘함', -8, 'flower', '秀', 56, 4.6);

const kaikin = (() => {
  const r = rng('kaikin');
  const frame: StampStroke[] = [{ d: squareFrame(20, 5, 80, 95, 7, r), width: 3.8 }, { d: speck(84, 70), width: 1.1, duration: 60 }];
  const body = write(columns([col('皆勤')], 50, 50, 41, 1), r, { size: 41, width: 3.5, jitter: 0.7 });
  return stamp('kaikin', '皆勤 · 개근', 'correct', -3, { frame, body, bodyTiming: { perUnit: 2.4, min: 70, max: 220, overlap: 0.3 } });
})();

const goukaku = (() => {
  const r = rng('goukaku');
  const frame = sealRing(r, 45.5, 3.6, { inner: 40 });
  // 가로쓰기 (왼쪽 → 오른쪽) — 합격 도장은 가로가 흔하다
  const body = write(
    glyphs('合格').map((glyph, i) => ({ glyph, x: 33.5 + i * 33, y: 50 })),
    r,
    { size: 32, width: 3.2, jitter: 0.8 },
  );
  return stamp('goukaku', '合格 · 합격', 'correct', -5, { frame, body, bodyTiming: { perUnit: 2.6, min: 70, max: 220, overlap: 0.3 } });
})();

export const sealStampSet = { sumi, ken, hatsu, iwai, kaikin, goukaku, shu };

// ───── 이름 인감 테두리 (글자는 NameSeal 이 사용자 글꼴로 얹는다) ─────

export function nameSealFrame(shape: 'round' | 'square'): StampDefinition {
  const r = rng(`name-seal-${shape}`);
  const frame = shape === 'round' ? sealRing(r, 44.5, 4.4, { specks: 1 }) : [{ d: squareFrame(8, 8, 92, 92, 6, r), width: 4.4 }];
  return stamp(`name-seal-${shape}`, '이름 도장', 'correct', shape === 'round' ? -4 : 2, { frame, body: [] });
}

export interface NameSealChar {
  ch: string;
  x: number;
  y: number;
  /** 글자 크기 (100 기준) */
  size: number;
}

/** 이름 글자를 인감 안에 놓는다 — 1자 가운데, 2·3자 세로 한 줄, 4자 오른쪽 줄부터 2×2. 공백은 빼고 4자까지 */
export function nameSealLayout(name: string): NameSealChar[] {
  const chars = [...name.replace(/\s+/g, '')].slice(0, 4);
  const n = chars.length;
  if (n === 0) return [];
  if (n === 1) return [{ ch: chars[0]!, x: 50, y: 50, size: 52 }];
  if (n === 4) return chars.map((ch, i) => ({ ch, x: i < 2 ? 65 : 35, y: i % 2 === 0 ? 35 : 65, size: 29 }));
  const size = n === 2 ? 34 : 24;
  const step = n === 2 ? 34 : 24;
  return chars.map((ch, i) => ({ ch, x: 50, y: 50 + (i - (n - 1) / 2) * step, size }));
}

// ───── 라디오 체조 ─────

const taiso = (() => {
  const r = rng('taiso');
  const frame = sealRing(r, 45, 3, { specks: 1 });
  const rays = Array.from({ length: 8 }, (_, k) => turn(`M0 -${25 + r()} L0 -${33 + r() * 1.5}`, k * 45 + 22.5, 50, 52));
  const face = [
    ring(50, 52, 17, r, { from: -80, sweep: 368, wobble: 0.8 }),
    ...rays,
    speck(44, 49),
    speck(56, 49),
    'M43 56 Q50 63 57 56',
  ];
  const body: StampStroke[] = face.map((d, i) => ({
    d: i === 0 || i > 8 ? d : wobble(d, r, 0.8),
    width: i === 9 || i === 10 ? 4 : i === 0 ? 3.6 : 3,
  }));
  return stamp('taiso', 'ラジオ体操 · 출석 해님', 'correct', -6, { frame, body, bodyTiming: { perUnit: 3, min: 60, max: 360, overlap: 0.45 } });
})();

const shusseki = kanjiSeal('shusseki', '出 · 출석', 5, 'round', '出', 54, 5.2);

export const radioStampSet = { taiso, shusseki };

/** 출석 — 찍은 날 수 · 전체 · 개근 (하루도 빠짐없이) */
export function attendance(days: boolean[]): { count: number; total: number; perfect: boolean } {
  const count = days.filter(Boolean).length;
  return { count, total: days.length, perfect: days.length > 0 && count === days.length };
}

// ───── 계절 도장 (그림) ─────

function picture(id: string, label: string, tone: StampTone, tilt: number, paths: string[], width: number, timing: Parameters<typeof sequence>[1], frameRadius = 46.5): StampDefinition {
  const r = rng(id);
  const frame: StampStroke[] = [
    { d: ring(50, 50, frameRadius, r, { from: -60 + r() * 30, sweep: 300 + r() * 30, wobble: 0.9 }), width: 2 },
    { d: speck(50 + (frameRadius + 2.4) * Math.cos(2.4), 50 + (frameRadius + 2.4) * Math.sin(2.4)), width: 1, duration: 60 },
  ];
  const body = art(paths, r, { x: 9, y: 9, size: 82 }, width);
  return stamp(id, label, tone, tilt, { frame, body, bodyAt: 0.4, bodyTiming: timing });
}

const sakura = picture(
  'season-sakura',
  '봄 · 벚꽃',
  'spring',
  -8,
  [
    ...Array.from({ length: 5 }, (_, k) => turn('M0 -6 C-13 -11 -20 -27 -10 -37 Q-4 -40 0 -33 Q4 -40 10 -37 C20 -27 13 -11 0 -6', k * 72 + 4)),
    ring(50, 50, 5, rng('sakura-core'), { sweep: 360, wobble: 0.3 }),
    ...Array.from({ length: 5 }, (_, k) => turn('M0 -8 L0 -15', k * 72 + 40)),
    'M84 18 Q88 22 86 27 Q82 24 84 18',
    'M14 80 Q19 80 20 85 Q15 86 14 80',
  ],
  3.6,
  { perUnit: 2.2, min: 70, max: 300, overlap: 0.4 },
);

const hanabi = picture(
  'season-hanabi',
  '여름 · 불꽃놀이',
  'summer',
  6,
  [
    ...Array.from({ length: 14 }, (_, k) => {
      const long = k % 2 === 0;
      const [a, b] = long ? [10, 36] : [12, 28];
      return turn(`M0 -${a} L0 -${b} M0 -${b + 5} L0.2 -${b + 5.1}`, k * (360 / 14), 46, 48);
    }),
    ...Array.from({ length: 7 }, (_, k) => turn('M0 -4 L0 -10', k * (360 / 7) + 10, 82, 80)),
    'M20 88 L20.2 88.1',
    'M88 24 L88.2 24.1',
  ],
  3.2,
  { perUnit: 2.6, min: 60, max: 220, overlap: 0.72 },
);

const momiji = (() => {
  // 단풍잎 — 뾰족한 잎 일곱 장. 끝(tip)과 골(valley)을 번갈아 잇는 한 획
  const tips = [
    [-90, 42],
    [-52, 38],
    [-12, 36],
    [32, 22],
    [148, 22],
    [192, 36],
    [232, 38],
  ];
  const at = (deg: number, rr: number) => [50 + rr * Math.cos((deg * Math.PI) / 180), 54 + rr * Math.sin((deg * Math.PI) / 180)] as const;
  let d = '';
  const order = [0, 1, 2, 3, 4, 5, 6, 0];
  order.forEach((ti, i) => {
    const [deg, rr] = tips[ti]!;
    const [tx, ty] = at(deg!, rr!);
    if (i === 0) d += `M${tx.toFixed(1)} ${ty.toFixed(1)}`;
    else {
      const prev = tips[order[i - 1]!]!;
      let mid = (prev[0]! + deg!) / 2;
      if (ti === 0) mid = (232 + 270) / 2;
      const [vx, vy] = at(mid, ti === 4 ? 14 : 15);
      const [s1x, s1y] = at(mid - 6, rr! * 0.55);
      d += ` Q${s1x.toFixed(1)} ${s1y.toFixed(1)} ${vx.toFixed(1)} ${vy.toFixed(1)} Q${at(deg! - 4, rr! * 0.6)[0].toFixed(1)} ${at(deg! - 4, rr! * 0.6)[1].toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`;
    }
  });
  const veins = tips.filter((_, i) => i !== 3 && i !== 4).map(([deg, rr]) => {
    const [x, y] = at(deg!, rr! * 0.68);
    return `M50 56 L${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return picture('season-momiji', '가을 · 단풍', 'autumn', -5, [d, 'M50 56 Q50 74 44 92', ...veins], 3.2, { perUnit: 1.8, min: 70, max: 520, overlap: 0.35 });
})();

const yuki = picture(
  'season-yuki',
  '겨울 · 눈 결정',
  'winter',
  4,
  [
    ...Array.from({ length: 6 }, (_, k) => turn('M0 -5 L0 -38', k * 60)),
    ...Array.from({ length: 6 }, (_, k) => turn('M-8 -24 L0 -16 L8 -24', k * 60)),
    ...Array.from({ length: 6 }, (_, k) => turn('M-6 -34 L0 -28 L6 -34', k * 60)),
    'M86 82 L86.2 82.1',
    'M14 20 L14.2 20.1',
  ],
  3.2,
  { perUnit: 2.4, min: 60, max: 240, overlap: 0.6 },
);

export const seasonStampSet = { sakura, hanabi, momiji, yuki };

// ───── 명소 (스탬프 랠리) ─────

const fuji = (() => {
  const r = rng('place-fuji');
  const frame: StampStroke[] = [{ d: squareFrame(8, 10, 92, 90, 12, r), width: 3.4 }];
  const body = art(
    [
      'M8 80 L36 34 Q50 26 64 34 L92 80',
      'M30 44 L38 50 L45 43 L51 51 L57 43 L64 49 L70 44',
      ring(76, 22, 7, r, { sweep: 366, wobble: 0.4 }),
      'M14 22 Q22 16 30 22 Q36 18 42 22',
      'M4 90 Q50 84 96 90',
    ],
    r,
    { x: 14, y: 14, size: 72 },
    3,
  );
  return stamp('place-fuji', '富士山 · 후지산', 'accent', -4, { frame, body, bodyTiming: { perUnit: 2, min: 80, max: 380, overlap: 0.3 } });
})();

const torii = (() => {
  const r = rng('place-torii');
  const frame = sealRing(r, 45.5, 3, { specks: 1 });
  const body = art(
    [
      'M6 22 Q28 30 50 29 Q72 30 94 22',
      'M16 36 L84 36',
      'M50 30 L50 45',
      'M14 50 L86 50',
      'M30 36 L25 94',
      'M70 36 L75 94',
    ],
    r,
    { x: 16, y: 14, size: 68 },
    3.6,
  );
  return stamp('place-torii', '鳥居 · 신사 도리이', 'correct', 5, { frame, body, bodyTiming: { perUnit: 2.2, min: 90, max: 320, overlap: 0.3 } });
})();

export const placeStampSet = { fuji, torii };

/** 랠리 진행률 0–1 */
export const rallyProgress = (collected: number, total: number): number => clampRatio(collected, total);

// ───── 채점 표시 (선생님 빨간 펜) ─────
// 테두리 없는 빠른 펜 자국 — 기본 maru·check·hanamaru 와 같은 굵기 토큰(stamp.stroke · strokeFine)과 색(stamp.correct).

/** 표시 하나가 다 그어지기까지의 상한 */
const MARK_BUDGET = 900;

function mark(id: string, label: string, tilt: number, strokes: StampStroke[], viewBox?: string): StampDefinition {
  return { id, label, tone: 'correct', tilt, strokes: fitTime(strokes, MARK_BUDGET), ...(viewBox ? { viewBox } : {}) };
}

const polar = (cx: number, cy: number, deg: number, rr: number): [number, number] => [cx + rr * Math.cos((deg * Math.PI) / 180), cy + rr * Math.sin((deg * Math.PI) / 180)];

/** 안에서 밖으로 도는 소용돌이 (하나마루의 가운데) — 반지름 r0 → r1 을 turns 바퀴, 시계 방향 */
function swirl(cx: number, cy: number, r0: number, r1: number, turns: number, from: number, r: () => number): string {
  const n = Math.round(turns * 30);
  const ph = r() * 6.28;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const rr = r0 + (r1 - r0) * t + Math.sin(t * 9 + ph) * 0.6 * t;
    const [x, y] = polar(cx, cy, from + 360 * turns * t, rr);
    pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return `M${pts.join(' L')}`;
}

/** 꽃잎 테두리 한 획 — 둥근 꽃잎 n 장 (C 곡선이라 하나마루의 Q 꽃잎보다 통통하다) */
function petalRing(cx: number, cy: number, n: number, inner: number, outer: number, from: number, r: () => number): string {
  const span = 360 / n;
  const j = (k: number) => (r() - 0.5) * 2 * k;
  let d = '';
  let prev = from;
  for (let k = 0; k <= n; k++) {
    const a = from + k * span + (k === n ? 3 : 0);
    const [x, y] = polar(cx, cy, a, inner + j(0.6));
    if (k === 0) d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
    else {
      const [c1x, c1y] = polar(cx, cy, prev + span * 0.24, outer + j(0.8));
      const [c2x, c2y] = polar(cx, cy, a - span * 0.24, outer + j(0.8));
      d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    prev = a;
  }
  return d;
}

/** ◎ 두 겹 동그라미 — 아주 잘함. 바깥 원을 닫은 뒤 안쪽 원을 살짝 비껴 한 번 더 */
const nijuumaru = (() => {
  const r = rng('nijuumaru');
  return mark('nijuumaru', '◎ 아주 잘함', -6, [
    { d: ring(50, 50, 38, r, { from: -78, sweep: 374, wobble: 1.1 }), duration: 460 },
    { d: ring(51.5, 51, 20, r, { from: -64, sweep: 372, wobble: 0.7 }), duration: 340, delay: 420 },
  ]);
})();

/** △ 부분 정답 — 꼭짓점에서 시작해 한 획으로 돌고, 마지막 모서리는 살짝 열린 채 끝난다 */
const sankaku = (() => {
  const r = rng('sankaku');
  return mark('sankaku', '△ 부분 정답', -3, [{ d: wobble('M50 14 L14 80 L86 79 L55 20', r, 2.4), duration: 640 }]);
})();

/** ☆ 별 — 한 번에 그은 다섯 꼭짓점 (꼭대기 → 오른쪽 아래 → 왼쪽 → 오른쪽 → 왼쪽 아래 → 꼭대기 조금 지나) */
const hoshi = (() => {
  const r = rng('hoshi');
  const tip = (k: number) => polar(50, 54, -90 + k * 144, 41 + (r() - 0.5) * 3);
  const pts = [0, 1, 2, 3, 4, 5].map(tip);
  const [ex, ey] = pts[5]!;
  // 끝은 첫 변을 따라 조금 더 내려간다 (손이 멈추며 지나침)
  const [nx, ny] = pts[1]!;
  const over = [ex + (nx - ex) * 0.07, ey + (ny - ey) * 0.07];
  const d = `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} L${over[0]!.toFixed(1)} ${over[1]!.toFixed(1)}`;
  return mark('hoshi', '☆ 별', -5, [{ d: wobble(d, r, 1.8), duration: 760 }]);
})();

/** 큰 하나마루 — 만점. 소용돌이를 더 감고 꽃잎 12장 */
const oohanamaru = (() => {
  const r = rng('oohanamaru');
  return mark('oohanamaru', '💮 만점', -6, [
    { d: swirl(50, 50, 3.5, 27, 2.6, -90, r), weight: 'fine', duration: 480 },
    { d: petalRing(50, 50, 12, 33.5, 46, -90, r), weight: 'fine', duration: 520, delay: 380 },
  ]);
})();

/** 작은 소용돌이 — 잘한 줄 옆에 붙이는 くるくる */
const kurukuru = (() => {
  const r = rng('kurukuru');
  return mark('kurukuru', '잘한 줄 표시', -8, [{ d: swirl(50, 50, 6, 34, 2.1, -100, r), duration: 620 }]);
})();

/** 물결 밑줄 — 잘한 곳 아래 긋는 물결. 가로로 긴 viewBox 라 글 아래에 폭만 맞춰 쓴다 */
const namisen = (() => {
  const r = rng('namisen');
  const segs: string[] = [];
  let x = 6;
  let y = 51;
  segs.push(`M${x} ${y}`);
  for (let k = 0; x < 90; k++) {
    const h = 7 * (0.9 + r() * 0.2);
    const a = 4.6 * (0.85 + r() * 0.3) * (k % 2 === 0 ? -1 : 1);
    const nx = Math.min(94, x + h);
    const ny = y - 0.12 * h;
    segs.push(`Q${(x + h / 2).toFixed(1)} ${(y + a * 2).toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)}`);
    [x, y] = [nx, ny];
  }
  return mark('namisen', '물결 밑줄', 0, [{ d: segs.join(' '), weight: 'fine', duration: 620 }], '0 38 100 24');
})();

/** 화살표 — "여기 다시 보기". 휘어 오르는 줄기 다음 머리를 한 획으로 */
const yajirushi = (() => {
  const r = rng('yajirushi');
  const shaft = wobble('M14 84 C18 52 42 28 80 25', r, 1.2);
  const end = parsePath(shaft).at(-1)!.p;
  const [tx, ty, cx, cy] = [end[4]!, end[5]!, end[2]!, end[3]!];
  const back = Math.atan2(cy - ty, cx - tx);
  const wing = (s: number, len: number) => [tx + len * Math.cos(back + s), ty + len * Math.sin(back + s)];
  const [w1, w2] = [wing(0.72, 20), wing(-0.66, 19)];
  const head = `M${w1[0]!.toFixed(1)} ${w1[1]!.toFixed(1)} L${(tx + 1.5).toFixed(1)} ${ty.toFixed(1)} L${w2[0]!.toFixed(1)} ${w2[1]!.toFixed(1)}`;
  return mark('yajirushi', '화살표 · 다시 보기', 0, [
    { d: shaft, duration: 440 },
    { d: wobble(head, r, 1), duration: 260, delay: 400 },
  ]);
})();

/** 「」 인용 강조 괄호 — 왼쪽 위 「 다음 오른쪽 아래 」, 각각 한 획 */
const kagikakko = (() => {
  const r = rng('kagikakko');
  return mark('kagikakko', '「」 강조', -2, [
    { d: wobble('M44 15 L18 16 L19 48', r, 1.6), duration: 320 },
    { d: wobble('M81 52 L82 85 L55 84', r, 1.6), duration: 320, delay: 340 },
  ]);
})();

export const teacherMarkSet = { nijuumaru, sankaku, hoshi, oohanamaru, kurukuru, namisen, yajirushi, kagikakko };
